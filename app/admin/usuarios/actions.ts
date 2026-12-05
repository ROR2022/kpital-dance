'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/admin/auth'
import { describeDbError, type FormState } from '@/lib/admin/form-parse'
import { generateTempPassword, validateTempPassword } from '@/lib/admin/temp-password'
import { isUserRole, ROLE_LABELS, type UserRole } from '@/lib/admin/user-roles'
import { createServiceClient } from '@/lib/supabase/admin'

export interface UserAccountState extends FormState {
  /** Solo cuando se creó una cuenta o se restableció la contraseña: se muestra UNA vez. */
  credentials?: { email: string; password: string }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function revalidateUsers(userId?: string) {
  revalidatePath('/admin/usuarios')
  if (userId) revalidatePath(`/admin/usuarios/${userId}`)
  // El rol de instructor afecta la ficha correspondiente en /admin/instructores.
  revalidatePath('/admin/instructores')
}

async function countAdmins(service: ReturnType<typeof createServiceClient>) {
  const { count } = await service.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin')
  return count ?? 0
}

/** Mensaje legible cuando `auth.admin.deleteUser` falla por una FK (ej. el cliente tiene eventos). */
function describeAuthDeleteError(message: string) {
  if (message.toLowerCase().includes('foreign key') || message.toLowerCase().includes('violates')) {
    return 'No se puede quitar: esta cuenta tiene datos asociados (eventos, ensayos, etc.). Primero reasigna o elimina esos registros.'
  }
  return `No se pudo quitar el acceso: ${message}`
}

// ───────────────────────── Alta de usuario (cualquier rol) ─────────────────────────

export async function createUserAccount(_prev: UserAccountState, formData: FormData): Promise<UserAccountState> {
  await requireAdmin()

  const fullName = String(formData.get('full_name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const phone = String(formData.get('phone') ?? '').trim()
  const roleRaw = String(formData.get('role') ?? '')
  const values = { full_name: fullName, email, phone, role: roleRaw }

  const passwordRaw = String(formData.get('password') ?? '').trim()

  const errors: Record<string, string> = {}
  if (fullName.length < 3) errors.full_name = 'Escribe el nombre completo.'
  if (!EMAIL_PATTERN.test(email)) errors.email = 'Ingresa un correo válido.'
  if (!isUserRole(roleRaw)) errors.role = 'Selecciona un rol válido.'
  const passwordError = validateTempPassword(passwordRaw)
  if (passwordError) errors.password = passwordError
  if (Object.keys(errors).length) return { errors, values }
  const role = roleRaw as UserRole

  const service = createServiceClient()
  const password = passwordRaw || generateTempPassword()
  const { data: created, error: userError } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  })
  if (userError || !created.user) {
    const exists = userError?.message.toLowerCase().includes('already')
    return {
      values,
      errors: exists ? { email: 'Ya existe una cuenta con este correo.' } : undefined,
      message: exists ? undefined : `No se pudo crear la cuenta: ${userError?.message}`,
    }
  }
  const userId = created.user.id

  // upsert, no insert: el trigger `on_auth_user_created` ya creó la fila (role='client',
  // status='pendiente') al llamar admin.createUser; aquí la sobreescribimos con lo que eligió
  // el admin y la dejamos activa de inmediato (las altas manuales no pasan por aprobación).
  const { error: profileError } = await service
    .from('profiles')
    .upsert({ id: userId, role, full_name: fullName, phone: phone || null, status: 'activo' })
  if (profileError) {
    await service.auth.admin.deleteUser(userId)
    return { values, message: describeDbError(profileError) }
  }

  if (role === 'instructor') {
    const { error: instructorError } = await service
      .from('instructors')
      .insert({ full_name: fullName, profile_id: userId })
    if (instructorError) {
      // Sin la ficha de instructor, la cuenta no podría ver su agenda: se revierte todo.
      await service.auth.admin.deleteUser(userId)
      return { values, message: describeDbError(instructorError) }
    }
  }

  revalidateUsers(userId)
  return { ok: true, credentials: { email, password } }
}

// ───────────────────────── Activar cuenta pendiente ─────────────────────────

export async function activateUser(userId: string): Promise<UserAccountState> {
  await requireAdmin()
  const service = createServiceClient()
  const { error } = await service.from('profiles').update({ status: 'activo' }).eq('id', userId)
  if (error) return { message: describeDbError(error) }
  revalidateUsers(userId)
  return { ok: true }
}

// ───────────────────────── Cambiar rol ─────────────────────────

export async function changeUserRole(userId: string, _prev: UserAccountState, formData: FormData): Promise<UserAccountState> {
  const { user: actingUser } = await requireAdmin()
  if (userId === actingUser.id) return { message: 'No puedes cambiar tu propio rol. Pide a otro administrador que lo haga.' }

  const roleRaw = String(formData.get('role') ?? '')
  if (!isUserRole(roleRaw)) return { message: 'Rol inválido.' }
  const newRole = roleRaw

  const service = createServiceClient()
  const { data: profile } = await service.from('profiles').select('id, role, full_name').eq('id', userId).maybeSingle()
  if (!profile) return { message: 'Este usuario ya no existe.' }
  const oldRole = profile.role as UserRole
  if (oldRole === newRole) return { ok: true }

  if (oldRole === 'admin' && (await countAdmins(service)) <= 1) {
    return { message: 'No puedes quitarle el rol al último administrador.' }
  }

  // El instructor pierde su ficha vinculada; el admin/cliente nuevo la gana (en blanco, se completa después).
  if (oldRole === 'instructor') {
    await service.from('instructors').update({ profile_id: null }).eq('profile_id', userId)
  }
  if (newRole === 'instructor') {
    const { error: instructorError } = await service
      .from('instructors')
      .insert({ full_name: profile.full_name ?? ROLE_LABELS.instructor, profile_id: userId })
    if (instructorError) return { message: describeDbError(instructorError) }
  }

  const { error } = await service.from('profiles').update({ role: newRole }).eq('id', userId)
  if (error) return { message: describeDbError(error) }

  revalidateUsers(userId)
  return { ok: true }
}

// ───────────────────────── Restablecer contraseña ─────────────────────────

export async function resetUserPassword(userId: string, formData: FormData): Promise<UserAccountState> {
  await requireAdmin()
  const service = createServiceClient()
  const { data: account } = await service.auth.admin.getUserById(userId)
  if (!account.user) return { message: 'Esta cuenta ya no existe.' }

  const passwordRaw = String(formData.get('password') ?? '').trim()
  const passwordError = validateTempPassword(passwordRaw)
  if (passwordError) return { errors: { password: passwordError } }

  const password = passwordRaw || generateTempPassword()
  const { error } = await service.auth.admin.updateUserById(userId, { password })
  if (error) return { message: `No se pudo restablecer: ${error.message}` }

  return { ok: true, credentials: { email: account.user.email ?? '', password } }
}

// ───────────────────────── Quitar acceso (borrar cuenta) ─────────────────────────

export async function revokeUserAccess(userId: string): Promise<UserAccountState> {
  const { user: actingUser } = await requireAdmin()
  if (userId === actingUser.id) return { message: 'No puedes quitar tu propio acceso.' }

  const service = createServiceClient()
  const { data: profile } = await service.from('profiles').select('role').eq('id', userId).maybeSingle()
  if (!profile) return { ok: true }

  if (profile.role === 'admin' && (await countAdmins(service)) <= 1) {
    return { message: 'No puedes quitar al último administrador.' }
  }

  if (profile.role === 'instructor') {
    await service.from('instructors').update({ profile_id: null }).eq('profile_id', userId)
  }

  const { error } = await service.auth.admin.deleteUser(userId)
  if (error) return { message: describeAuthDeleteError(error.message) }

  revalidateUsers()
  return { ok: true }
}

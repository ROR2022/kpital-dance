'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/admin/auth'
import { describeDbError, type FormState } from '@/lib/admin/form-parse'
import { generateTempPassword, validateTempPassword } from '@/lib/admin/temp-password'
import { createServiceClient } from '@/lib/supabase/admin'

export interface InstructorAccessState extends FormState {
  /** Se muestra UNA sola vez al admin para que la comparta con el instructor. */
  credentials?: { email: string; password: string }
}

const instructorPath = (id: string) => `/admin/instructores/${id}`

async function loadInstructor(instructorId: string) {
  const service = createServiceClient()
  const { data } = await service
    .from('instructors')
    .select('id, full_name, profile_id')
    .eq('id', instructorId)
    .maybeSingle()
  return { service, instructor: data }
}

/** Crea la cuenta (rol instructor) y la vincula a la ficha `instructors.profile_id`. */
export async function createInstructorAccount(
  instructorId: string,
  _prev: InstructorAccessState,
  formData: FormData
): Promise<InstructorAccessState> {
  await requireAdmin()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const values = { email }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { values, errors: { email: 'Ingresa un correo válido.' } }

  const { service, instructor } = await loadInstructor(instructorId)
  if (!instructor) return { values, message: 'El instructor ya no existe.' }
  if (instructor.profile_id) return { values, message: 'Este instructor ya tiene cuenta de acceso.' }

  const passwordRaw = String(formData.get('password') ?? '').trim()
  const passwordError = validateTempPassword(passwordRaw)
  if (passwordError) return { values, errors: { password: passwordError } }

  const password = passwordRaw || generateTempPassword()
  const { data: created, error: userError } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: instructor.full_name },
  })
  if (userError || !created.user) {
    const exists = userError?.message.toLowerCase().includes('already')
    return exists
      ? { values, errors: { email: 'Ya existe una cuenta con este correo.' } }
      : { values, message: `No se pudo crear la cuenta: ${userError?.message}` }
  }

  const userId = created.user.id
  const { error: profileError } = await service
    .from('profiles')
    .insert({ id: userId, role: 'instructor', full_name: instructor.full_name })
  const { error: linkError } = profileError
    ? { error: profileError }
    : await service.from('instructors').update({ profile_id: userId }).eq('id', instructorId)

  if (profileError || linkError) {
    // Sin vínculo la cuenta quedaría huérfana: se revierte (el perfil cae en cascada).
    await service.auth.admin.deleteUser(userId)
    return { values, message: describeDbError(profileError ?? linkError!) }
  }

  revalidatePath(instructorPath(instructorId))
  revalidatePath('/admin/instructores')
  return { ok: true, credentials: { email, password } }
}

export async function resetInstructorPassword(instructorId: string, formData: FormData): Promise<InstructorAccessState> {
  await requireAdmin()
  const { service, instructor } = await loadInstructor(instructorId)
  if (!instructor?.profile_id) return { message: 'Este instructor no tiene cuenta de acceso.' }

  const passwordRaw = String(formData.get('password') ?? '').trim()
  const passwordError = validateTempPassword(passwordRaw)
  if (passwordError) return { errors: { password: passwordError } }

  const { data: account } = await service.auth.admin.getUserById(instructor.profile_id)
  const password = passwordRaw || generateTempPassword()
  const { error } = await service.auth.admin.updateUserById(instructor.profile_id, { password })
  if (error) return { message: `No se pudo restablecer: ${error.message}` }
  return { ok: true, credentials: { email: account.user?.email ?? '', password } }
}

/** Quita el acceso: desvincula la ficha y borra la cuenta. La ficha, horarios y ensayos se quedan. */
export async function revokeInstructorAccess(instructorId: string): Promise<InstructorAccessState> {
  await requireAdmin()
  const { service, instructor } = await loadInstructor(instructorId)
  if (!instructor?.profile_id) return { ok: true }

  const { error: unlinkError } = await service.from('instructors').update({ profile_id: null }).eq('id', instructorId)
  if (unlinkError) return { message: describeDbError(unlinkError) }

  const { error } = await service.auth.admin.deleteUser(instructor.profile_id)
  if (error) return { message: `Se desvinculó, pero no se pudo borrar la cuenta: ${error.message}` }

  revalidatePath(instructorPath(instructorId))
  revalidatePath('/admin/instructores')
  return { ok: true }
}

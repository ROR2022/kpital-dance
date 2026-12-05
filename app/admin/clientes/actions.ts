'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/admin/auth'
import {
  clientEventEditFields,
  clientEventFields,
  musicFields,
  paymentFields,
  REHEARSAL_STATUS_OPTIONS,
  rehearsalFields,
  videoFields,
} from '@/lib/admin/client-event-fields'
import { generateTempPassword, validateTempPassword } from '@/lib/admin/temp-password'
import { describeDbError, type FormState, parseEntityForm } from '@/lib/admin/form-parse'
import { createServiceClient } from '@/lib/supabase/admin'

export interface CreateClientEventState extends FormState {
  /** Solo cuando se creó una cuenta nueva: se muestra UNA vez al admin para compartirla. */
  credentials?: { email: string; password: string }
  eventId?: string
}

const CONTRACTS_BUCKET = 'contracts'

const eventPath = (eventId: string) => `/admin/clientes/${eventId}`

function revalidateEvent(eventId: string) {
  revalidatePath(eventPath(eventId))
  revalidatePath('/admin/clientes')
  revalidatePath('/admin')
}

// ───────────────────────── Alta cliente + evento ─────────────────────────

export async function createClientEvent(
  _prev: CreateClientEventState,
  formData: FormData
): Promise<CreateClientEventState> {
  const { supabase } = await requireAdmin()
  const mode = formData.get('client_mode') === 'existing' ? 'existing' : 'new'

  const raw: Record<string, string> = { client_mode: mode }
  for (const key of ['client_id', 'client_full_name', 'client_email', 'client_phone', 'quote_id']) {
    raw[key] = String(formData.get(key) ?? '').trim()
  }

  const event = parseEntityForm(clientEventFields, formData)
  const errors: Record<string, string> = { ...event.errors }
  Object.assign(raw, event.raw)

  if (mode === 'existing') {
    if (!raw.client_id) errors.client_id = 'Selecciona un cliente.'
  } else {
    if (raw.client_full_name.length < 3) errors.client_full_name = 'Escribe el nombre completo.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.client_email)) errors.client_email = 'Ingresa un correo válido.'
  }
  const passwordRaw = String(formData.get('password') ?? '').trim()
  if (mode === 'new') {
    const passwordError = validateTempPassword(passwordRaw)
    if (passwordError) errors.password = passwordError
  }
  if (Object.keys(errors).length) return { errors, values: raw }

  let clientId = raw.client_id
  let credentials: CreateClientEventState['credentials']
  const service = createServiceClient()

  if (mode === 'new') {
    const password = passwordRaw || generateTempPassword()
    const email = raw.client_email.toLowerCase()
    const { data: created, error: userError } = await service.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: raw.client_full_name },
    })
    if (userError || !created.user) {
      const exists = userError?.message.toLowerCase().includes('already')
      return {
        values: raw,
        errors: exists
          ? { client_email: 'Ya existe una cuenta con este correo. Elige «Cliente existente».' }
          : undefined,
        message: exists ? undefined : `No se pudo crear la cuenta: ${userError?.message}`,
      }
    }

    const { error: profileError } = await service.from('profiles').insert({
      id: created.user.id,
      role: 'client',
      full_name: raw.client_full_name,
      phone: raw.client_phone || null,
    })
    if (profileError) {
      await service.auth.admin.deleteUser(created.user.id)
      return { values: raw, message: describeDbError(profileError) }
    }
    clientId = created.user.id
    credentials = { email, password }
  }

  const { data: inserted, error: eventError } = await supabase
    .from('client_events')
    .insert({ ...event.values, client_id: clientId } as never)
    .select('id')
    .single()

  if (eventError || !inserted) {
    // Sin evento, la cuenta recién creada quedaría huérfana: se revierte.
    if (credentials) await service.auth.admin.deleteUser(clientId)
    return { values: raw, message: describeDbError(eventError ?? { message: 'sin datos' }) }
  }

  if (raw.quote_id) {
    await supabase.from('quote_requests').update({ status: 'cerrado' }).eq('id', raw.quote_id)
    revalidatePath('/admin/cotizaciones')
  }
  revalidateEvent(inserted.id)

  if (!credentials) redirect(eventPath(inserted.id))
  return { ok: true, credentials, eventId: inserted.id }
}

export async function updateClientEvent(eventId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin()
  const { values, errors, raw, isValid } = parseEntityForm(clientEventEditFields, formData)
  if (!isValid) return { errors, values: raw }

  const { error } = await supabase.from('client_events').update(values as never).eq('id', eventId)
  if (error) return { message: describeDbError(error), values: raw }

  revalidateEvent(eventId)
  return { ok: true, values: raw }
}

export async function deleteClientEvent(eventId: string): Promise<FormState> {
  const { supabase } = await requireAdmin()

  // Los contratos viven en Storage: se borran antes porque el cascade solo limpia las filas.
  const { data: files } = await supabase.storage.from(CONTRACTS_BUCKET).list(eventId)
  if (files?.length) {
    await supabase.storage.from(CONTRACTS_BUCKET).remove(files.map((file) => `${eventId}/${file.name}`))
  }

  const { error } = await supabase.from('client_events').delete().eq('id', eventId)
  if (error) return { message: describeDbError(error) }

  revalidatePath('/admin/clientes')
  revalidatePath('/admin')
  redirect('/admin/clientes')
}

export async function resetClientPassword(clientId: string, formData: FormData): Promise<FormState & { password?: string }> {
  await requireAdmin()
  const service = createServiceClient()

  const { data: profile } = await service.from('profiles').select('role').eq('id', clientId).single()
  if (profile?.role !== 'client') return { message: 'Solo se puede restablecer la contraseña de clientes.' }

  const passwordRaw = String(formData.get('password') ?? '').trim()
  const passwordError = validateTempPassword(passwordRaw)
  if (passwordError) return { errors: { password: passwordError } }

  const password = passwordRaw || generateTempPassword()
  const { error } = await service.auth.admin.updateUserById(clientId, { password })
  if (error) return { message: `No se pudo restablecer: ${error.message}` }
  return { ok: true, password }
}

// ───────────────────────── Registros hijos del evento ─────────────────────────

type ChildTable = 'rehearsals' | 'payments' | 'music_selections' | 'rehearsal_videos'

const childFields = {
  rehearsals: rehearsalFields,
  payments: paymentFields,
  music_selections: musicFields,
  rehearsal_videos: videoFields,
} as const

export async function addEventRecord(
  table: ChildTable,
  eventId: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const { supabase, user } = await requireAdmin()
  const { values, errors, raw, isValid } = parseEntityForm([...childFields[table]], formData)

  if (table === 'payments' && typeof values.amount === 'number' && values.amount <= 0) {
    errors.amount = 'El monto debe ser mayor a cero.'
  }
  if (!isValid || Object.keys(errors).length) return { errors, values: raw }

  const row: Record<string, unknown> = { ...values, client_event_id: eventId }
  if (table === 'payments') row.registered_by = user.id

  const { error } = await supabase.from(table).insert(row as never)
  if (error) return { message: describeDbError(error), values: raw }

  revalidateEvent(eventId)
  return { ok: true, savedAt: Date.now() }
}

export async function deleteEventRecord(
  table: ChildTable | 'contracts',
  eventId: string,
  recordId: string
): Promise<FormState> {
  const { supabase } = await requireAdmin()

  if (table === 'contracts') {
    const { data: contract } = await supabase
      .from('contracts')
      .select('storage_path')
      .eq('id', recordId)
      .eq('client_event_id', eventId)
      .single()
    if (contract) await supabase.storage.from(CONTRACTS_BUCKET).remove([contract.storage_path])
  }

  const { error } = await supabase.from(table).delete().eq('id', recordId).eq('client_event_id', eventId)
  if (error) return { message: describeDbError(error) }

  revalidateEvent(eventId)
  return { ok: true }
}

export async function setRehearsalStatus(eventId: string, rehearsalId: string, formData: FormData) {
  const { supabase } = await requireAdmin()
  const status = String(formData.get('status') ?? '')
  if (!REHEARSAL_STATUS_OPTIONS.some((option) => option.value === status)) return

  await supabase.from('rehearsals').update({ status }).eq('id', rehearsalId).eq('client_event_id', eventId)
  revalidateEvent(eventId)
}

/** El PDF ya se subió desde el navegador a Storage; aquí solo se registra la fila. */
export async function registerContract(eventId: string, storagePath: string): Promise<FormState> {
  const { supabase } = await requireAdmin()
  if (!storagePath.startsWith(`${eventId}/`)) return { message: 'Ruta de archivo inválida.' }

  const { error } = await supabase.from('contracts').insert({ client_event_id: eventId, storage_path: storagePath })
  if (error) {
    await supabase.storage.from(CONTRACTS_BUCKET).remove([storagePath])
    return { message: describeDbError(error) }
  }

  revalidateEvent(eventId)
  return { ok: true }
}

'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/admin/auth'
import { describeDbError, type FormState } from '@/lib/admin/form-parse'
import { SETTING_FIELDS } from '@/lib/site-settings'

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin()

  const raw: Record<string, string> = {}
  const errors: Record<string, string> = {}
  for (const field of SETTING_FIELDS) {
    const value = String(formData.get(field.key) ?? '').trim()
    raw[field.key] = value
    if (field.key === 'whatsapp_number' && value && !/^\d{10,15}$/.test(value.replace(/[\s+-]/g, ''))) {
      errors[field.key] = 'Usa solo dígitos con lada de país (10 a 15 dígitos).'
    }
    if (field.key.endsWith('_url') && value && !/^https?:\/\//.test(value)) {
      errors[field.key] = 'Debe empezar con https://'
    }
  }
  if (Object.keys(errors).length) return { errors, values: raw }

  const now = new Date().toISOString()
  const rows = SETTING_FIELDS.map((field) => ({
    key: field.key,
    value: field.key === 'whatsapp_number' ? raw[field.key].replace(/\D/g, '') : raw[field.key],
    updated_at: now,
  }))
  const { error } = await supabase.from('settings').upsert(rows, { onConflict: 'key' })
  if (error) return { message: describeDbError(error), values: raw }

  revalidatePath('/', 'layout')
  return { ok: true, values: raw }
}

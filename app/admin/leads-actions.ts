'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/admin/auth'

// Estados válidos por bandeja (deben coincidir con los CHECK de 0003_public_content.sql).
const LEAD_TABLES = {
  quote_requests: { path: '/admin/cotizaciones', statuses: ['nuevo', 'contactado', 'cerrado', 'descartado'] },
  class_enrollment_requests: {
    path: '/admin/inscripciones',
    statuses: ['nuevo', 'contactado', 'inscrito', 'descartado'],
  },
} as const

export type LeadTable = keyof typeof LEAD_TABLES

export async function updateLeadStatus(table: LeadTable, id: string, formData: FormData) {
  const { supabase } = await requireAdmin()
  const config = LEAD_TABLES[table]
  const status = String(formData.get('status') ?? '')
  if (!config || !(config.statuses as readonly string[]).includes(status)) return

  await supabase.from(table).update({ status }).eq('id', id)
  revalidatePath(config.path)
  revalidatePath('/admin')
}

import 'server-only'
import { CATEGORY_LABELS, formatCurrency, toDateTimeLocal } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import type { FieldConfig, FieldOption, Row } from './entities'

type AnyTable = 'venues'

/** Carga las opciones de cada campo `relation` (sedes, disciplinas, instructores…). */
export async function loadRelationOptions(fields: FieldConfig[]) {
  const supabase = await createClient()
  const relationFields = fields.filter((field) => field.type === 'relation' && field.relation)

  const entries = await Promise.all(
    relationFields.map(async (field) => {
      const { table, labelColumn } = field.relation!
      const { data } = await supabase
        .from(table as AnyTable)
        .select(`id, ${labelColumn}`)
        .order(labelColumn as 'name')
      const options: FieldOption[] = ((data ?? []) as unknown as Row[]).map((row) => ({
        value: String(row.id),
        label: String(row[labelColumn] ?? ''),
      }))
      return [field.name, options] as const
    })
  )
  return Object.fromEntries(entries)
}

/** Fila de la base → strings para los `defaultValue` del formulario. */
export function toFormValues(fields: FieldConfig[], row?: Row | null) {
  const values: Record<string, string> = {}
  for (const field of fields) {
    const value = row ? row[field.name] : field.defaultValue
    if (field.type === 'boolean') {
      values[field.name] = value ? 'on' : ''
    } else if (value === null || value === undefined) {
      values[field.name] = ''
    } else if (field.type === 'datetime') {
      values[field.name] = toDateTimeLocal(String(value))
    } else if (field.type === 'time') {
      values[field.name] = String(value).slice(0, 5)
    } else if (field.type === 'list') {
      values[field.name] = Array.isArray(value) ? value.join('\n') : String(value)
    } else {
      values[field.name] = String(value)
    }
  }
  return values
}

/** Opciones de paquete con categoría y precio, ej. "Plata · XV años — $32,000". */
export async function loadPackageOptions(): Promise<FieldOption[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('packages')
    .select('id, name, category, price, is_active')
    .order('category')
    .order('sort_order')
  return (data ?? []).map((pkg) => ({
    value: pkg.id,
    label: [
      `${pkg.name} · ${CATEGORY_LABELS[pkg.category ?? ''] ?? 'Sin categoría'}`,
      pkg.price !== null ? formatCurrency(pkg.price) : null,
      pkg.is_active ? null : '(inactivo)',
    ]
      .filter(Boolean)
      .join(' — '),
  }))
}

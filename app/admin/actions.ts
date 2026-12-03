'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/admin/auth'
import { getEntity } from '@/lib/admin/entities'
import { describeDbError, type FormState, parseEntityForm } from '@/lib/admin/form-parse'
import { createClient } from '@/lib/supabase/server'

// Las tablas de entidades se eligen en runtime desde el registro, así que el cliente tipado
// no puede inferir la fila exacta; se valida con parseEntityForm y RLS hace el resto.
type AnyTable = 'venues'

export async function saveEntity(
  slug: string,
  id: string | null,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const { supabase } = await requireAdmin()
  const entity = getEntity(slug)
  if (!entity) return { message: 'Entidad desconocida.' }

  const { values, errors, raw, isValid } = parseEntityForm(entity.fields, formData)
  if (!isValid) return { errors, values: raw }

  const table = supabase.from(entity.table as AnyTable)
  const { error } = id
    ? await table.update(values as never).eq('id', id)
    : await table.insert(values as never)
  if (error) return { message: describeDbError(error), values: raw }

  revalidatePath(`/admin/${slug}`)
  revalidatePath('/', 'layout') // el sitio público lee estas tablas
  redirect(`/admin/${slug}`)
}

export async function deleteEntity(slug: string, id: string): Promise<FormState> {
  const { supabase } = await requireAdmin()
  const entity = getEntity(slug)
  if (!entity) return { message: 'Entidad desconocida.' }

  const { error } = await supabase
    .from(entity.table as AnyTable)
    .delete()
    .eq('id', id)
  if (error) return { message: describeDbError(error) }

  revalidatePath(`/admin/${slug}`)
  revalidatePath('/', 'layout')
  redirect(`/admin/${slug}`)
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

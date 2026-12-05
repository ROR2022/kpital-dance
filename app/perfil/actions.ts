'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { FormState } from '@/lib/admin/form-parse'
import { createClient } from '@/lib/supabase/server'

export async function updateOwnProfile(_prevState: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const fullName = String(formData.get('full_name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const avatarUrl = String(formData.get('avatar_url') ?? '').trim()
  const values = { full_name: fullName, phone, avatar_url: avatarUrl }

  if (!fullName) {
    return { values, errors: { full_name: 'El nombre no puede estar vacío.' } }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: fullName, phone: phone || null, avatar_url: avatarUrl || null })
    .eq('id', user.id)

  if (error) {
    console.error('[perfil] no se pudo actualizar el perfil', error)
    return { values, message: 'No se pudo guardar. Inténtalo de nuevo.' }
  }

  revalidatePath('/perfil')
  return { values, ok: true, savedAt: Date.now() }
}

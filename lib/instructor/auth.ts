import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Candado de las páginas del instructor (además de proxy.ts y RLS). Devuelve el cliente de
 * Supabase con la sesión del usuario: los ensayos solo salen si están asignados a su ficha.
 */
export async function requireInstructor() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name, avatar_url, status')
    .eq('id', user.id)
    .single()
  if (profile?.role !== 'instructor') redirect('/login')
  if (profile.status !== 'activo') redirect('/cuenta-pendiente')

  return { supabase, user, profile }
}

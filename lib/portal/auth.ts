import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Candado de las páginas del portal (además de proxy.ts y RLS). Devuelve el cliente de Supabase
 * con la sesión del usuario: todas las consultas del portal pasan por RLS, así que un cliente
 * solo puede leer sus propios eventos aunque cambie el id en la URL.
 */
export async function requireClient() {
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
  if (profile?.role !== 'client') redirect('/login')
  if (profile.status !== 'activo') redirect('/cuenta-pendiente')

  return { supabase, user, profile }
}

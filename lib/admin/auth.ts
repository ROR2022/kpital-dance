import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Segundo candado (además de proxy.ts y RLS) para páginas y Server Actions de /admin.
 * Las Server Actions son endpoints POST que cualquiera puede invocar, así que cada una
 * debe llamar a esto antes de tocar datos.
 */
export async function requireAdmin() {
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
  if (profile?.role !== 'admin') redirect('/login')
  if (profile.status !== 'activo') redirect('/cuenta-pendiente')

  return { supabase, user, profile }
}

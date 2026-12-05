import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { UpdatePasswordForm } from './update-password-form'

export default async function ActualizarPasswordPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  // Solo accesible con la sesión de recuperación que deja /auth/confirm.
  if (!user) redirect('/login')

  return <UpdatePasswordForm />
}

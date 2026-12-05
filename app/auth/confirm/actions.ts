'use server'

import type { EmailOtpType } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Verifica el token del enlace de recuperación (u otro OTP por correo) solo cuando la persona
 * hace clic real en "Continuar", no en el GET inicial de `/auth/confirm`. Así, si un escáner de
 * seguridad del correo (Gmail, Outlook, antivirus) previsita el enlace antes de que el usuario
 * lo abra, esa visita no consume el token de un solo uso.
 */
export async function confirmRecoveryLink(formData: FormData) {
  const tokenHash = formData.get('token_hash')
  const type = formData.get('type') as EmailOtpType | null
  const next = (formData.get('next') as string | null) || '/'

  if (typeof tokenHash === 'string' && tokenHash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    if (!error) redirect(next)
    console.error('[auth/confirm] verifyOtp falló', error)
  }

  redirect('/recuperar-password?error=enlace_invalido')
}

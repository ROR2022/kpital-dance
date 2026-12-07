import { redirect } from 'next/navigation'
import { BackHomeLink } from '@/components/auth/back-home-link'
import { Monogram } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'
import { ROLE_REDIRECT } from '@/lib/role-redirect'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '../auth-actions'

const STATUS_COPY: Record<string, { title: string; body: string }> = {
  pendiente: {
    title: 'Tu cuenta está pendiente de activación',
    body: 'Ya creaste tu cuenta. Un administrador de K’PITAL Dance debe activarla antes de que puedas entrar. Te avisaremos cuando esté lista.',
  },
  suspendido: {
    title: 'Tu cuenta está suspendida',
    body: 'Un administrador suspendió el acceso a esta cuenta. Si crees que es un error, contacta a K’PITAL Dance.',
  },
}

export default async function CuentaPendientePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role, status').eq('id', user.id).single()
  if (!profile) redirect('/login')
  // Si ya está activa, no tiene nada que hacer aquí: la mandamos a su área.
  if (profile.status === 'activo') redirect(ROLE_REDIRECT[profile.role] ?? '/login')

  const copy = STATUS_COPY[profile.status] ?? STATUS_COPY.pendiente

  return (
    <main id="main" className="relative grid min-h-screen place-items-center bg-background px-4 py-16">
      <BackHomeLink />
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="flex flex-col items-center gap-4">
          <Monogram size="lg" preload />
          <h1 className="font-serif text-2xl">{copy.title}</h1>
          <p className="text-sm text-muted-foreground">{copy.body}</p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline" className="w-full">
            Cerrar sesión
          </Button>
        </form>
      </div>
    </main>
  )
}

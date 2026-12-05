import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { Monogram } from '@/components/layout/brand-mark'
import { ROLE_LABELS, isUserRole } from '@/lib/admin/user-roles'
import { ROLE_REDIRECT } from '@/lib/role-redirect'
import { createClient } from '@/lib/supabase/server'
import { ProfileForm } from './profile-form'
import { PasswordForm } from './password-form'

export default async function PerfilPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name, phone, avatar_url')
    .eq('id', user.id)
    .single()
  if (!profile) redirect('/login')

  const backHref = isUserRole(profile.role) ? ROLE_REDIRECT[profile.role] : '/login'

  return (
    <main id="main" className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center gap-4">
        <Monogram size="sm" />
        <div>
          <Link
            href={backHref}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft aria-hidden="true" className="size-3" />
            Volver
          </Link>
          <h1 className="font-serif text-2xl">Mi perfil</h1>
        </div>
      </div>

      <div className="grid gap-8">
        <section className="grid gap-4 rounded-lg border border-border p-6">
          <div>
            <h2 className="font-medium">Datos de la cuenta</h2>
            <p className="text-sm text-muted-foreground">
              {isUserRole(profile.role) ? ROLE_LABELS[profile.role] : profile.role} · {user.email}
            </p>
          </div>
          <ProfileForm
            fullName={profile.full_name ?? ''}
            phone={profile.phone ?? ''}
            avatarUrl={profile.avatar_url}
          />
        </section>

        <section className="grid gap-4 rounded-lg border border-border p-6">
          <div>
            <h2 className="font-medium">Contraseña</h2>
            <p className="text-sm text-muted-foreground">Cambia tu contraseña de acceso.</p>
          </div>
          <PasswordForm />
        </section>
      </div>
    </main>
  )
}

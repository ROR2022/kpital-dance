import { ExternalLink, LogOut, User } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { AdminNav } from '@/components/admin/admin-nav'
import { Monogram, Wordmark } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/ui/user-avatar'
import { requireAdmin } from '@/lib/admin/auth'
import { signOut } from '../auth-actions'

export const metadata: Metadata = {
  title: 'Administración',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile, user } = await requireAdmin()

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="border-b border-border lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div className="flex items-center gap-3 px-6 py-5">
          <Monogram size="sm" />
          <div className="grid gap-1">
            <Wordmark className="text-sm" />
            <span className="text-xs text-muted-foreground">Administración</span>
          </div>
        </div>
        {/* En móvil el menú se colapsa para no empujar el contenido fuera de pantalla. */}
        <details className="group px-3 pb-4 lg:hidden">
          <summary className="cursor-pointer rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted">
            Menú
          </summary>
          <div className="pt-3">
            <AdminNav />
          </div>
        </details>
        <div className="hidden px-3 pb-6 lg:block">
          <AdminNav />
        </div>
        <div className="grid gap-1 border-t border-border px-3 py-4">
          <div className="flex items-center gap-3 px-3 pb-1">
            <UserAvatar name={profile.full_name} url={profile.avatar_url} size="sm" />
            <p className="truncate text-xs text-muted-foreground" title={user.email}>
              {profile.full_name ?? user.email}
            </p>
          </div>
          <Link
            href="/perfil"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <User aria-hidden="true" className="size-4" />
            Mi perfil
          </Link>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            Ver sitio
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="ghost" className="w-full justify-start gap-3 px-3 text-muted-foreground">
              <LogOut aria-hidden="true" />
              Cerrar sesión
            </Button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  )
}

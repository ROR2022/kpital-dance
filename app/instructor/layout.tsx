import { LogOut } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Monogram, Wordmark } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/ui/user-avatar'
import { requireInstructor } from '@/lib/instructor/auth'
import { signOut } from '../auth-actions'

export const metadata: Metadata = {
  title: 'Mi agenda',
  robots: { index: false, follow: false },
}

export default async function InstructorLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireInstructor()
  const firstName = profile.full_name?.split(' ')[0]

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/instructor" aria-label="K’PITAL Dance, mi agenda" className="flex items-center gap-3">
            <Monogram size="sm" />
            <Wordmark className="hidden text-xs sm:inline-flex" />
          </Link>
          <div className="flex items-center gap-3">
            {firstName && <span className="hidden text-sm text-muted-foreground sm:inline">Hola, {firstName}</span>}
            <Link
              href="/perfil"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              aria-label="Mi perfil"
            >
              <UserAvatar name={profile.full_name} url={profile.avatar_url} size="sm" />
              <span className="hidden sm:inline">Mi perfil</span>
            </Link>
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground">
                <LogOut aria-hidden="true" />
                Salir
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  )
}

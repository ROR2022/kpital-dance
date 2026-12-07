'use client'

import { Menu, Share2, UserRound, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ShareMenu } from '@/components/layout/share-menu'
import { Button, buttonVariants } from '@/components/ui/button'
import { navLinks } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { Monogram, Wordmark } from './brand-mark'

export function SiteHeader() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="K’PITAL Dance, ir al inicio"
          className="flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Monogram size="sm" />
          <Wordmark className="hidden text-xs sm:inline" />
        </Link>

        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = link.href === pathname
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'text-sm text-muted-foreground transition-colors hover:text-foreground',
                      isActive && 'text-primary'
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ShareMenu
            trigger={
              <Button variant="ghost" size="icon" aria-label="Compartir K’PITAL Dance">
                <Share2 aria-hidden="true" />
              </Button>
            }
          />

          {/* Acceso único para clientes, instructores y admin: /login redirige según el rol. */}
          <Link
            href="/login"
            aria-label="Iniciar sesión"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'icon' }),
              'sm:w-auto sm:gap-2 sm:px-3',
              pathname === '/login' && 'border-primary text-primary'
            )}
          >
            <UserRound aria-hidden="true" />
            <span className="hidden sm:inline">Iniciar sesión</span>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {isMenuOpen && (
        <nav id="mobile-nav" aria-label="Principal móvil" className="border-t border-border xl:hidden">
          <ul className="flex flex-col px-4 py-2 sm:px-6">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block border-b border-border/60 py-3 text-sm text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <ShareMenu
                trigger={
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 border-b border-border/60 py-3 text-sm text-foreground"
                  >
                    <Share2 aria-hidden="true" className="size-4" />
                    Compartir
                  </button>
                }
              />
            </li>
            <li>
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-2 py-3 text-sm text-primary"
              >
                <UserRound aria-hidden="true" className="size-4" />
                Iniciar sesión
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}

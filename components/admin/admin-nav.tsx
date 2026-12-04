'use client'

import {
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Gem,
  LayoutDashboard,
  MapPin,
  MessageSquareQuote,
  Music2,
  Newspaper,
  Settings,
  ShieldCheck,
  UserRound,
  UserRoundCheck,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const groups = [
  {
    label: 'Operación',
    links: [
      { href: '/admin', label: 'Resumen', icon: LayoutDashboard },
      { href: '/admin/clientes', label: 'Clientes y eventos', icon: Users },
      { href: '/admin/cotizaciones', label: 'Cotizaciones', icon: ClipboardList },
      { href: '/admin/inscripciones', label: 'Inscripciones', icon: UserRoundCheck },
    ],
  },
  {
    label: 'Contenido del sitio',
    links: [
      { href: '/admin/eventos', label: 'Eventos', icon: CalendarDays },
      { href: '/admin/testimonios', label: 'Testimonios', icon: MessageSquareQuote },
      { href: '/admin/publicaciones', label: 'Publicaciones', icon: Newspaper },
      { href: '/admin/paquetes', label: 'Paquetes', icon: Gem },
    ],
  },
  {
    label: 'Clases',
    links: [
      { href: '/admin/disciplinas', label: 'Disciplinas', icon: Music2 },
      { href: '/admin/horarios', label: 'Horarios', icon: CalendarClock },
      { href: '/admin/instructores', label: 'Instructores', icon: UserRound },
      { href: '/admin/sedes', label: 'Sedes', icon: MapPin },
    ],
  },
  {
    label: 'Configuración',
    links: [
      { href: '/admin/usuarios', label: 'Usuarios y accesos', icon: ShieldCheck },
      { href: '/admin/ajustes', label: 'Ajustes del sitio', icon: Settings },
    ],
  },
]

export function AdminNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Panel de administración" className="grid gap-6">
      {groups.map((group) => (
        <div key={group.label} className="grid gap-1">
          <p className="px-3 text-xs tracking-widest text-muted-foreground uppercase">{group.label}</p>
          <ul className="grid gap-0.5">
            {group.links.map(({ href, label, icon: Icon }) => {
              const isActive = href === '/admin' ? pathname === href : pathname.startsWith(href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

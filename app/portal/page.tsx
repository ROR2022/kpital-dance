import { ChevronRight, MessageCircle } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { buttonVariants } from '@/components/ui/button'
import { CATEGORY_LABELS, formatLongDate } from '@/lib/format'
import { requireClient } from '@/lib/portal/auth'
import { eventCoverImage } from '@/lib/portal/cover'
import { buildWhatsAppHref, getSiteSettings } from '@/lib/site-settings'

export default async function PortalHomePage() {
  const { supabase } = await requireClient()
  // RLS: solo devuelve los eventos del cliente autenticado.
  const { data: events } = await supabase
    .from('client_events')
    .select('id, title, category, event_date, hero_photo_url, status')
    .order('event_date', { ascending: true, nullsFirst: false })

  if (events?.length === 1) redirect(`/portal/${events[0].id}`)

  if (!events?.length) {
    const settings = await getSiteSettings()
    return (
      <div className="grid place-items-center gap-4 rounded-2xl border border-border bg-card px-6 py-16 text-center">
        <h1 className="font-serif text-2xl">Aún no tienes eventos</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Cuando registremos tu evento aparecerá aquí el avance de tus ensayos, pagos, música y videos.
        </p>
        <a
          href={buildWhatsAppHref(settings, 'Hola, ya tengo cuenta en el portal pero no veo mi evento.')}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ size: 'lg' })}
        >
          <MessageCircle aria-hidden="true" />
          Escríbenos por WhatsApp
        </a>
      </div>
    )
  }

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl">Mis eventos</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {events.map((event) => (
          <li key={event.id}>
            <Link
              href={`/portal/${event.id}`}
              className="group block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/60"
            >
              <div className="relative aspect-video">
                <Image
                  src={eventCoverImage(event)}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 360px, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="grid gap-0.5">
                  <span className="font-medium">{event.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {CATEGORY_LABELS[event.category]} · {formatLongDate(event.event_date)}
                  </span>
                </div>
                <ChevronRight
                  aria-hidden="true"
                  className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1"
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

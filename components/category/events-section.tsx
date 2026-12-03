import Image from 'next/image'
import { SectionHeading } from '@/components/layout/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { buildWhatsAppUrl } from '@/lib/mock-data'
import { createClient } from '@/lib/supabase/server'
import { cn } from '@/lib/utils'

const categoryLabels: Record<string, string> = {
  social: 'Social',
  workshop: 'Workshop',
  masterclass: 'Masterclass',
  showcase: 'Gala',
}

const fallbackImageByCategory: Record<string, string> = {
  social: '/images/event-social.png',
  workshop: '/images/event-workshop.png',
  masterclass: '/images/event-masterclass.png',
  showcase: '/images/event-gala.png',
}

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

export async function EventsSection() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('events')
    .select('id, title, category, starts_at, flyer_url, venues(name)')
    .eq('is_published', true)
    .order('starts_at', { ascending: true })

  const events = data ?? []

  return (
    <section
      id="eventos"
      aria-labelledby="eventos-title"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8"
    >
      <SectionHeading
        id="eventos-title"
        eyebrow="Próximos eventos"
        title="Noches para bailar y aprender"
        description="Fiestas, talleres y funciones abiertos al público. Reserva tu lugar por WhatsApp."
      />
      <ul className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {events.map((event) => (
          <li key={event.id}>
            <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card">
              <div className="relative aspect-4/5 overflow-hidden">
                <Image
                  src={event.flyer_url || fallbackImageByCategory[event.category ?? ''] || '/images/event-social.png'}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 300px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <p className="text-xs font-medium tracking-[0.25em] text-primary uppercase">
                  {categoryLabels[event.category ?? ''] ?? event.category}
                </p>
                <h3 className="font-serif text-xl leading-snug">{event.title}</h3>
                <dl className="space-y-1 text-sm text-muted-foreground">
                  <div>
                    <dt className="sr-only">Fecha</dt>
                    <dd>{dateFormatter.format(new Date(event.starts_at))}</dd>
                  </div>
                  <div>
                    <dt className="sr-only">Lugar</dt>
                    <dd>{event.venues?.name}</dd>
                  </div>
                </dl>
                <a
                  href={buildWhatsAppUrl(`Hola, quiero reservar boletos para ${event.title}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: 'outline' }), 'mt-auto')}
                >
                  Reservar boleto
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}

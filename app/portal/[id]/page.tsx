import {
  CalendarClock,
  CalendarDays,
  ExternalLink,
  FileText,
  MessageCircle,
  Music2,
  Video,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { LiveUpdates, type LiveSubscription } from '@/components/live-updates'
import { PAYMENT_METHOD_OPTIONS } from '@/lib/admin/client-event-fields'
import {
  CATEGORY_LABELS,
  daysUntil,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatLongDate,
  formatWeekdayTime,
} from '@/lib/format'
import { requireClient } from '@/lib/portal/auth'
import { eventCoverImage } from '@/lib/portal/cover'
import { buildWhatsAppHref, getSiteSettings } from '@/lib/site-settings'
import { cn } from '@/lib/utils'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const REHEARSAL_STATUS: Record<string, { label: string; className: string }> = {
  programado: { label: 'Programado', className: 'border-border text-muted-foreground' },
  completado: { label: 'Completado', className: 'border-primary/50 bg-primary/10 text-primary' },
  cancelado: { label: 'Cancelado', className: 'border-border text-muted-foreground line-through' },
}

export default async function ClientEventDashboard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID_PATTERN.test(id)) notFound()

  const { supabase } = await requireClient()
  // Todas las consultas pasan por RLS: si el evento no es del cliente, no regresa nada → 404.
  const { data: event } = await supabase
    .from('client_events')
    .select('id, title, category, event_date, hero_photo_url, status, total_rehearsals_planned, packages(name)')
    .eq('id', id)
    .maybeSingle()
  if (!event) notFound()

  const [{ data: summary }, { data: rehearsals }, { data: payments }, { data: videos }, { data: music }, { data: contracts }, settings] =
    await Promise.all([
      supabase.from('client_event_summary').select('*').eq('client_event_id', id).maybeSingle(),
      supabase
        .from('rehearsals')
        .select('id, scheduled_at, status, notes, instructors(full_name), venues(name)')
        .eq('client_event_id', id)
        .order('scheduled_at'),
      supabase.from('payments').select('id, amount, paid_at, method').eq('client_event_id', id).order('paid_at', { ascending: false }),
      supabase.from('rehearsal_videos').select('id, title, cloudinary_url, created_at').eq('client_event_id', id).order('created_at', { ascending: false }),
      supabase.from('music_selections').select('id, title, reference_url, notes').eq('client_event_id', id).order('created_at'),
      supabase.from('contracts').select('id, storage_path, uploaded_at').eq('client_event_id', id).order('uploaded_at', { ascending: false }),
      getSiteSettings(),
    ])

  const done = summary?.rehearsals_done ?? 0
  const planned = event.total_rehearsals_planned
  const progress = planned ? Math.min(100, Math.round((done / planned) * 100)) : 0
  const nextRehearsal = (rehearsals ?? []).find((rehearsal) => rehearsal.scheduled_at === summary?.next_rehearsal_at)
  const remaining = daysUntil(event.event_date)
  const hasPrice = summary?.package_price != null
  const contactHref = buildWhatsAppHref(settings, `Hola, soy cliente de K’PITAL Dance. Tengo una duda sobre «${event.title}».`)

  const actions: { href: string; label: string; icon: LucideIcon; count?: number; external?: boolean; disabled?: boolean }[] = [
    { href: '#videos', label: 'Videos de ensayo', icon: Video, count: videos?.length },
    { href: '#musica', label: 'Mi música', icon: Music2, count: music?.length },
    {
      href: `/portal/${id}/contrato`,
      label: 'Mi contrato',
      icon: FileText,
      external: true,
      disabled: !contracts?.length,
    },
    { href: '#ensayos', label: 'Mis ensayos', icon: CalendarDays, count: rehearsals?.length },
    { href: '#pagos', label: 'Mis pagos', icon: Wallet, count: payments?.length },
    { href: contactHref, label: 'Contacto', icon: MessageCircle, external: true },
  ]

  return (
    <div className="grid gap-6">
      {/* ── Tarjeta principal (mockup propuesta01) ── */}
      <section aria-labelledby="evento-title" className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-6">
          <div className="grid gap-0.5">
            <p className="text-xs tracking-widest text-muted-foreground uppercase">Mi evento</p>
            <h1 id="evento-title" className="font-serif text-2xl leading-tight sm:text-3xl">
              {event.title}
            </h1>
          </div>
          <LiveUpdates channel={`client-event-${id}`} subscriptions={liveSubscriptions(id)} />
        </div>

        <div className="relative mx-5 mt-4 aspect-video overflow-hidden rounded-xl sm:mx-6">
          <Image
            src={eventCoverImage(event)}
            alt=""
            fill
            preload
            sizes="(min-width: 768px) 720px, 100vw"
            className="object-cover"
          />
          {event.status !== 'en_proceso' && (
            <span className="absolute top-3 left-3 rounded-full bg-background/80 px-3 py-1 text-xs backdrop-blur">
              {event.status === 'completado' ? 'Evento completado' : 'Evento cancelado'}
            </span>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-4 px-5 py-5 sm:px-6">
          <Stat label="Fecha del evento">
            <span className="block">{formatLongDate(event.event_date)}</span>
            {remaining !== null && remaining >= 0 && (
              <span className="text-xs font-normal text-primary">
                {remaining === 0 ? '¡Es hoy!' : remaining === 1 ? 'Falta 1 día' : `Faltan ${remaining} días`}
              </span>
            )}
          </Stat>
          <Stat label="Paquete contratado">
            {event.packages?.name ?? 'Por definir'}
            <span className="block text-xs font-normal text-muted-foreground">{CATEGORY_LABELS[event.category]}</span>
          </Stat>
        </dl>

        <div className="border-t border-border px-5 py-5 sm:px-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Progreso de ensayos</p>
              <p className="gold-text font-serif text-4xl">{progress}%</p>
            </div>
            <p className="text-sm text-muted-foreground">
              {done} de {planned} {planned === 1 ? 'ensayo' : 'ensayos'}
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Progreso de ensayos"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="gold-fill h-full rounded-full transition-[width] duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4">
            <Stat label="Pagos realizados">{formatCurrency(summary?.paid_amount ?? 0)}</Stat>
            <Stat label="Saldo pendiente">
              {!hasPrice ? (
                'Por definir'
              ) : (summary?.balance_due ?? 0) <= 0 ? (
                <span className="text-primary">Liquidado</span>
              ) : (
                formatCurrency(summary?.balance_due)
              )}
            </Stat>
          </dl>
        </div>

        <div className="flex items-start gap-3 border-t border-border px-5 py-5 sm:px-6">
          <CalendarClock aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="font-medium">Próximo ensayo</p>
            {nextRehearsal ? (
              <p className="text-sm text-muted-foreground">
                {formatWeekdayTime(nextRehearsal.scheduled_at)}
                {[nextRehearsal.venues?.name, nextRehearsal.instructors?.full_name].filter(Boolean).length > 0 && (
                  <span className="block">
                    {[nextRehearsal.venues?.name, nextRehearsal.instructors?.full_name].filter(Boolean).join(' · ')}
                  </span>
                )}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Te avisaremos cuando agendemos el siguiente.</p>
            )}
          </div>
        </div>

        <nav aria-label="Accesos rápidos" className="border-t border-border p-5 sm:p-6">
          <ul className="grid grid-cols-3 gap-3">
            {actions.map(({ href, label, icon: Icon, count, external, disabled }) => {
              const content = (
                <>
                  <Icon aria-hidden="true" className="size-6 text-primary" />
                  <span className="text-center text-xs leading-tight sm:text-sm">{label}</span>
                  {count ? (
                    <span className="absolute top-2 right-2 rounded-full bg-primary/15 px-1.5 text-[0.65rem] text-primary">
                      {count}
                    </span>
                  ) : null}
                </>
              )
              const className = cn(
                'relative flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-border bg-background/60 p-2 transition-colors sm:aspect-auto sm:py-6',
                disabled ? 'cursor-not-allowed opacity-40' : 'hover:border-primary/60 hover:bg-primary/5'
              )
              return (
                <li key={label}>
                  {disabled ? (
                    <span className={className} aria-disabled="true" title="Aún no hay contrato cargado">
                      {content}
                    </span>
                  ) : external ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
                      {content}
                    </a>
                  ) : (
                    <Link href={href} className={className}>
                      {content}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
      </section>

      {/* ── Detalle ── */}
      <Section id="ensayos" title="Mis ensayos" empty={!rehearsals?.length} emptyText="Aún no hay ensayos agendados.">
        <ul className="divide-y divide-border">
          {rehearsals?.map((rehearsal) => {
            const status = REHEARSAL_STATUS[rehearsal.status] ?? REHEARSAL_STATUS.programado
            return (
              <li key={rehearsal.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="grid gap-0.5">
                  <span className={cn('font-medium', rehearsal.status === 'cancelado' && 'text-muted-foreground line-through')}>
                    {formatDateTime(rehearsal.scheduled_at)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {[rehearsal.venues?.name, rehearsal.instructors?.full_name, rehearsal.notes].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className={cn('shrink-0 rounded-full border px-2.5 py-0.5 text-xs', status.className)}>{status.label}</span>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section id="pagos" title="Mis pagos" empty={!payments?.length} emptyText="Aún no hay pagos registrados.">
        <ul className="divide-y divide-border">
          {payments?.map((payment) => (
            <li key={payment.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="text-muted-foreground">
                {formatDate(payment.paid_at)}
                {payment.method &&
                  ` · ${PAYMENT_METHOD_OPTIONS.find((option) => option.value === payment.method)?.label ?? payment.method}`}
              </span>
              <span className="font-medium">{formatCurrency(payment.amount)}</span>
            </li>
          ))}
        </ul>
        {hasPrice && (
          <p className="mt-3 border-t border-border pt-3 text-right text-sm text-muted-foreground">
            Total del paquete: <span className="text-foreground">{formatCurrency(summary?.package_price)}</span>
          </p>
        )}
      </Section>

      <Section id="videos" title="Videos de ensayo" empty={!videos?.length} emptyText="Aquí aparecerán los videos de tus ensayos.">
        <ul className="grid gap-5 sm:grid-cols-2">
          {videos?.map((video) => (
            <li key={video.id} className="grid gap-2">
              {/* preload="metadata": no descarga el video completo hasta que se reproduce. */}
              <video
                controls
                playsInline
                preload="metadata"
                src={video.cloudinary_url}
                className="aspect-video w-full rounded-lg border border-border bg-black"
              >
                <a href={video.cloudinary_url}>Descargar video</a>
              </video>
              <p className="text-sm">{video.title || 'Video de ensayo'}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="musica" title="Mi música" empty={!music?.length} emptyText="Aquí aparecerán las canciones de tu montaje.">
        <ul className="divide-y divide-border">
          {music?.map((song) => (
            <li key={song.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="grid gap-0.5">
                <span className="font-medium">{song.title}</span>
                {song.notes && <span className="text-xs text-muted-foreground">{song.notes}</span>}
              </span>
              {song.reference_url && (
                <a
                  href={song.reference_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-primary hover:underline"
                >
                  Escuchar
                  <ExternalLink aria-hidden="true" className="size-3.5" />
                </a>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="contrato" title="Mi contrato" empty={!contracts?.length} emptyText="Tu contrato aparecerá aquí cuando lo carguemos.">
        <ul className="divide-y divide-border">
          {contracts?.map((contract) => (
            <li key={contract.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <FileText aria-hidden="true" className="size-4 shrink-0 text-primary" />
                <span className="truncate">
                  {contract.storage_path.split('/').pop()?.replace(/^\d+-/, '') ?? 'contrato.pdf'}
                </span>
              </span>
              <a
                href={`/portal/${id}/contrato?c=${contract.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-primary hover:underline"
              >
                Ver PDF
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <p className="pb-4 text-center text-xs text-muted-foreground">
        ¿Algo no cuadra?{' '}
        <a href={contactHref} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          Escríbenos por WhatsApp
        </a>
      </p>
    </div>
  )
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-serif text-xl sm:text-2xl">{children}</dd>
    </div>
  )
}

function Section({
  id,
  title,
  empty,
  emptyText,
  children,
}: {
  id: string
  title: string
  empty: boolean
  emptyText: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 id={`${id}-title`} className="mb-3 font-serif text-xl">
        {title}
      </h2>
      {empty ? <p className="text-sm text-muted-foreground">{emptyText}</p> : children}
    </section>
  )
}

// Tablas de la migración 0011_realtime_client_portal que alimentan este dashboard.
function liveSubscriptions(eventId: string): LiveSubscription[] {
  const byEvent = ['rehearsals', 'payments', 'rehearsal_videos', 'music_selections', 'contracts'].map((table) => ({
    table,
    filter: `client_event_id=eq.${eventId}`,
  }))
  return [...byEvent, { table: 'client_events', event: 'UPDATE', filter: `id=eq.${eventId}` }]
}

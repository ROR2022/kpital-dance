import { CalendarDays, Clock, MapPin, Music2 } from 'lucide-react'
import { LiveUpdates, type LiveSubscription } from '@/components/live-updates'
import {
  businessDate,
  businessToday,
  CATEGORY_LABELS,
  formatLongDate,
  formatTimeRange,
  formatWeekdayTime,
  WEEKDAY_LABELS,
} from '@/lib/format'
import { requireInstructor } from '@/lib/instructor/auth'
import { cn } from '@/lib/utils'

const REHEARSAL_STATUS: Record<string, { label: string; className: string }> = {
  programado: { label: 'Programado', className: 'border-border text-muted-foreground' },
  completado: { label: 'Completado', className: 'border-primary/50 bg-primary/10 text-primary' },
  cancelado: { label: 'Cancelado', className: 'border-border text-muted-foreground line-through' },
}

/** Semana empezando en lunes, como se lee una agenda en México. */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

const REHEARSAL_SELECT =
  'id, scheduled_at, status, notes, venues(name, address), client_events(title, category, event_date)' as const

const mapsHref = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

export default async function InstructorAgendaPage() {
  const { supabase, user, profile } = await requireInstructor()

  // RLS: el instructor solo lee su propia ficha.
  const { data: instructors } = await supabase
    .from('instructors')
    .select('id, full_name, specialty')
    .eq('profile_id', user.id)
  const instructorIds = (instructors ?? []).map((instructor) => instructor.id)

  if (!instructorIds.length) {
    return (
      <div className="grid place-items-center gap-3 rounded-2xl border border-border bg-card px-6 py-16 text-center">
        <h1 className="font-serif text-2xl">Tu cuenta aún no está vinculada</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Pide a administración que vincule tu cuenta con tu ficha de instructor para ver tus clases y ensayos.
        </p>
      </div>
    )
  }

  const today = businessToday()
  const startOfToday = new Date(`${today.date}T00:00:00-06:00`).toISOString()

  // Los horarios de clase son públicos (el sitio los muestra), por eso se filtran por instructor.
  // Los ensayos además los acota RLS (instructor_read_own_rehearsals): nunca salen los de otro.
  const [{ data: classes }, { data: upcoming }, { data: recent }] = await Promise.all([
    supabase
      .from('class_schedules')
      .select('id, weekday, start_time, end_time, disciplines(name), venues(name, address)')
      .in('instructor_id', instructorIds)
      .eq('is_active', true)
      .order('start_time'),
    supabase
      .from('rehearsals')
      .select(REHEARSAL_SELECT)
      .in('instructor_id', instructorIds)
      .gte('scheduled_at', startOfToday)
      .order('scheduled_at')
      .limit(50),
    supabase
      .from('rehearsals')
      .select(REHEARSAL_SELECT)
      .in('instructor_id', instructorIds)
      .lt('scheduled_at', startOfToday)
      .order('scheduled_at', { ascending: false })
      .limit(10),
  ])

  const todayClasses = (classes ?? []).filter((session) => session.weekday === today.weekday)
  const todayRehearsals = (upcoming ?? []).filter(
    (rehearsal) => businessDate(rehearsal.scheduled_at) === today.date && rehearsal.status !== 'cancelado'
  )
  const nextRehearsals = (upcoming ?? []).filter((rehearsal) => rehearsal.status !== 'cancelado')
  const firstName = profile.full_name?.split(' ')[0]
  const specialty = instructors?.find((instructor) => instructor.specialty)?.specialty

  return (
    <div className="grid gap-6">
      <section aria-labelledby="agenda-title" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Mi agenda</p>
            <h1 id="agenda-title" className="mt-1 font-serif text-3xl">
              {firstName ? `Hola, ${firstName}` : 'Hola'}
            </h1>
            {specialty && <p className="mt-1 text-sm text-muted-foreground">{specialty}</p>}
          </div>
          <LiveUpdates channel={`instructor-${user.id}`} subscriptions={liveSubscriptions(instructorIds)} />
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-border p-4">
            <dt className="text-sm text-muted-foreground">Clases por semana</dt>
            <dd className="mt-1 font-serif text-3xl">{classes?.length ?? 0}</dd>
          </div>
          <div className="rounded-xl border border-border p-4">
            <dt className="text-sm text-muted-foreground">Ensayos próximos</dt>
            <dd className="mt-1 font-serif text-3xl">{nextRehearsals.length}</dd>
          </div>
        </dl>

        {/* ── Hoy ── */}
        <div className="mt-6 border-t border-border pt-5">
          <h2 className="flex items-center gap-2 font-medium">
            <CalendarDays aria-hidden="true" className="size-5 text-primary" />
            Hoy · {WEEKDAY_LABELS[today.weekday]} {formatLongDate(today.date).replace(/ de \d{4}$/, '')}
          </h2>
          {todayClasses.length || todayRehearsals.length ? (
            <ul className="mt-3 grid gap-2">
              {todayClasses.map((session) => (
                <li key={session.id} className="flex items-center gap-3 rounded-lg bg-muted/40 px-3 py-2 text-sm">
                  <span className="w-28 shrink-0 font-medium tabular-nums">{formatTimeRange(session.start_time, session.end_time)}</span>
                  <span>
                    Clase de {session.disciplines?.name ?? 'baile'}
                    {session.venues?.name && <span className="text-muted-foreground"> · {session.venues.name}</span>}
                  </span>
                </li>
              ))}
              {todayRehearsals.map((rehearsal) => (
                <li key={rehearsal.id} className="flex items-center gap-3 rounded-lg bg-primary/10 px-3 py-2 text-sm">
                  <span className="w-28 shrink-0 font-medium tabular-nums">{formatWeekdayTime(rehearsal.scheduled_at).split(' · ')[1]}</span>
                  <span>
                    Ensayo · {rehearsal.client_events?.title ?? 'Evento'}
                    {rehearsal.venues?.name && <span className="text-muted-foreground"> · {rehearsal.venues.name}</span>}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Sin clases ni ensayos hoy.</p>
          )}
        </div>
      </section>

      {/* ── Próximos ensayos ── */}
      <Section id="ensayos" title="Próximos ensayos">
        {upcoming?.length ? (
          <ul className="divide-y divide-border">
            {upcoming.map((rehearsal) => (
              <RehearsalItem key={rehearsal.id} rehearsal={rehearsal} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No tienes ensayos asignados por ahora.</p>
        )}
      </Section>

      {/* ── Clases semanales ── */}
      <Section id="clases" title="Mis clases semanales">
        {classes?.length ? (
          <ul className="grid gap-4">
            {WEEK_ORDER.filter((weekday) => classes.some((session) => session.weekday === weekday)).map((weekday) => (
              <li key={weekday}>
                <h3
                  className={cn(
                    'mb-2 text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground',
                    weekday === today.weekday && 'text-primary'
                  )}
                >
                  {WEEKDAY_LABELS[weekday]}
                  {weekday === today.weekday && ' · hoy'}
                </h3>
                <ul className="grid gap-2">
                  {classes
                    .filter((session) => session.weekday === weekday)
                    .map((session) => (
                      <li key={session.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-border px-3 py-2 text-sm">
                        <span className="flex items-center gap-2">
                          <Music2 aria-hidden="true" className="size-4 text-primary" />
                          <span className="font-medium">{session.disciplines?.name ?? 'Clase'}</span>
                        </span>
                        <span className="flex items-center gap-3 text-muted-foreground">
                          <span className="flex items-center gap-1 tabular-nums">
                            <Clock aria-hidden="true" className="size-3.5" />
                            {formatTimeRange(session.start_time, session.end_time)}
                          </span>
                          {session.venues?.name && <Venue name={session.venues.name} address={session.venues.address} />}
                        </span>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No tienes clases regulares asignadas.</p>
        )}
      </Section>

      {/* ── Historial ── */}
      {recent?.length ? (
        <Section id="historial" title="Ensayos recientes">
          <ul className="divide-y divide-border">
            {recent.map((rehearsal) => (
              <RehearsalItem key={rehearsal.id} rehearsal={rehearsal} />
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  )
}

interface RehearsalRow {
  id: string
  scheduled_at: string
  status: string
  notes: string | null
  venues: { name: string; address: string | null } | null
  client_events: { title: string; category: string; event_date: string | null } | null
}

function RehearsalItem({ rehearsal }: { rehearsal: RehearsalRow }) {
  const status = REHEARSAL_STATUS[rehearsal.status] ?? REHEARSAL_STATUS.programado
  const event = rehearsal.client_events
  return (
    <li className="grid gap-1 py-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <span className={cn('font-medium', rehearsal.status === 'cancelado' && 'text-muted-foreground line-through')}>
          {formatWeekdayTime(rehearsal.scheduled_at)}
        </span>
        <span className={cn('shrink-0 rounded-full border px-2.5 py-0.5 text-xs', status.className)}>{status.label}</span>
      </div>
      <p>
        {event?.title ?? 'Evento'}
        {event && (
          <span className="text-muted-foreground">
            {' '}
            · {CATEGORY_LABELS[event.category] ?? event.category}
            {event.event_date && ` · evento el ${formatLongDate(event.event_date)}`}
          </span>
        )}
      </p>
      {(rehearsal.venues?.name || rehearsal.notes) && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {rehearsal.venues?.name && <Venue name={rehearsal.venues.name} address={rehearsal.venues.address} />}
          {rehearsal.notes && <span>{rehearsal.notes}</span>}
        </p>
      )}
    </li>
  )
}

function Venue({ name, address }: { name: string; address: string | null }) {
  const content = (
    <>
      <MapPin aria-hidden="true" className="size-3.5" />
      {name}
    </>
  )
  return address ? (
    <a
      href={mapsHref(address)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1 underline-offset-4 hover:text-primary hover:underline"
      title={address}
    >
      {content}
    </a>
  ) : (
    <span className="flex items-center gap-1">{content}</span>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 id={`${id}-title`} className="mb-4 font-serif text-2xl">
        {title}
      </h2>
      {children}
    </section>
  )
}

// Ensayos (0011) y horarios de clase (0012) están en la publicación de Realtime.
function liveSubscriptions(instructorIds: string[]): LiveSubscription[] {
  return instructorIds.flatMap((id) => [
    { table: 'rehearsals', filter: `instructor_id=eq.${id}` },
    { table: 'class_schedules', filter: `instructor_id=eq.${id}` },
  ])
}

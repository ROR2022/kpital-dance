import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { EmptyState, PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { CATEGORY_LABELS, formatCurrency, formatDateTime } from '@/lib/format'

export default async function AdminDashboardPage() {
  const { supabase, profile } = await requireAdmin()
  const now = new Date().toISOString()
  const inTwoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()

  const [newQuotes, newEnrollments, activeEvents, upcoming, latestQuotes, balances] = await Promise.all([
    supabase.from('quote_requests').select('id', { count: 'exact', head: true }).eq('status', 'nuevo'),
    supabase.from('class_enrollment_requests').select('id', { count: 'exact', head: true }).eq('status', 'nuevo'),
    supabase.from('client_events').select('id', { count: 'exact', head: true }).eq('status', 'en_proceso'),
    supabase
      .from('rehearsals')
      .select('id, scheduled_at, client_event_id, client_events(title), instructors(full_name)')
      .eq('status', 'programado')
      .gte('scheduled_at', now)
      .lte('scheduled_at', inTwoWeeks)
      .order('scheduled_at')
      .limit(8),
    supabase
      .from('quote_requests')
      .select('id, full_name, category, created_at')
      .eq('status', 'nuevo')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('client_event_summary').select('balance_due'),
  ])

  const pendingBalance = (balances.data ?? []).reduce((sum, row) => sum + Math.max(0, row.balance_due ?? 0), 0)
  const firstName = profile.full_name?.split(' ')[0]

  return (
    <>
      <PageHeader title={firstName ? `Hola, ${firstName}` : 'Resumen'} description="Lo que requiere tu atención hoy." />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat href="/admin/cotizaciones?estado=nuevo" label="Cotizaciones nuevas" value={newQuotes.count ?? 0} />
        <Stat href="/admin/inscripciones?estado=nuevo" label="Inscripciones nuevas" value={newEnrollments.count ?? 0} />
        <Stat href="/admin/clientes" label="Eventos en proceso" value={activeEvents.count ?? 0} />
        <Stat href="/admin/clientes" label="Saldo por cobrar" value={formatCurrency(pendingBalance)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Próximos ensayos" description="Siguientes 14 días.">
          {upcoming.data?.length ? (
            <ul className="divide-y divide-border">
              {upcoming.data.map((rehearsal) => (
                <li key={rehearsal.id}>
                  <Link
                    href={`/admin/clientes/${rehearsal.client_event_id}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm hover:text-primary"
                  >
                    <span className="grid gap-0.5">
                      <span className="font-medium">{rehearsal.client_events?.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {rehearsal.instructors?.full_name ?? 'Sin instructor asignado'}
                      </span>
                    </span>
                    <span className="text-right text-muted-foreground">{formatDateTime(rehearsal.scheduled_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No hay ensayos programados en las próximas dos semanas.</EmptyState>
          )}
        </Panel>

        <Panel
          title="Cotizaciones sin atender"
          actions={
            <Link href="/admin/cotizaciones?estado=nuevo" className="text-sm text-primary hover:underline">
              Ver todas
            </Link>
          }
        >
          {latestQuotes.data?.length ? (
            <ul className="divide-y divide-border">
              {latestQuotes.data.map((quote) => (
                <li key={quote.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="grid gap-0.5">
                    <span className="font-medium">{quote.full_name}</span>
                    <span className="text-xs text-muted-foreground">{CATEGORY_LABELS[quote.category]}</span>
                  </span>
                  <span className="text-muted-foreground">{formatDateTime(quote.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>Todas las cotizaciones están atendidas.</EmptyState>
          )}
        </Panel>
      </div>
    </>
  )
}

function Stat({ href, label, value }: { href: string; label: string; value: ReactNode }) {
  return (
    <Link
      href={href}
      className="group rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/60"
    >
      <p className="text-xs tracking-widest text-muted-foreground uppercase">{label}</p>
      <p className="mt-2 flex items-end justify-between font-serif text-3xl">
        {value}
        <ArrowRight
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
        />
      </p>
    </Link>
  )
}

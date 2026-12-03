import { Plus } from 'lucide-react'
import Link from 'next/link'
import { EmptyState, PageHeader, StatusBadge } from '@/components/admin/page-header'
import { StatusTabs } from '@/components/admin/status-tabs'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/admin/auth'
import { CLIENT_EVENT_STATUS_OPTIONS } from '@/lib/admin/client-event-fields'
import { CATEGORY_LABELS, formatCurrency, formatDate } from '@/lib/format'

export default async function ClientEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>
}) {
  const { estado = 'en_proceso' } = await searchParams
  const { supabase } = await requireAdmin()

  let query = supabase
    .from('client_events')
    .select('id, title, category, event_date, status, profiles(full_name, phone), packages(name)')
    .order('event_date', { ascending: true, nullsFirst: false })
  if (estado !== 'todos') query = query.eq('status', estado)

  const [{ data: events }, { data: summaries }, { data: allStatuses }] = await Promise.all([
    query,
    supabase.from('client_event_summary').select('*'),
    supabase.from('client_events').select('status'),
  ])

  const summaryById = new Map((summaries ?? []).map((summary) => [summary.client_event_id, summary]))
  const counts = (allStatuses ?? []).reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <>
      <PageHeader
        title="Clientes y eventos"
        description="Cada evento contratado: ensayos, pagos, contrato, música y videos que el cliente ve en su portal."
        actions={
          <Link href="/admin/clientes/nuevo" className={buttonVariants({ size: 'lg' })}>
            <Plus aria-hidden="true" />
            Nuevo cliente
          </Link>
        }
      />
      <StatusTabs
        basePath="/admin/clientes"
        current={estado}
        tabs={[
          ...CLIENT_EVENT_STATUS_OPTIONS.map((option) => ({ ...option, count: counts[option.value] ?? 0 })),
          { value: 'todos', label: 'Todos', count: allStatuses?.length ?? 0 },
        ]}
      />

      {!events?.length ? (
        <EmptyState>
          No hay eventos en este estado. Crea uno con «Nuevo cliente» o conviértelo desde una cotización.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption className="sr-only">Eventos de clientes</caption>
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wider text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Evento</th>
                <th scope="col" className="px-4 py-3 font-medium">Fecha</th>
                <th scope="col" className="px-4 py-3 font-medium">Paquete</th>
                <th scope="col" className="px-4 py-3 font-medium">Ensayos</th>
                <th scope="col" className="px-4 py-3 font-medium">Saldo</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const summary = summaryById.get(event.id)
                const done = summary?.rehearsals_done ?? 0
                const planned = summary?.total_rehearsals_planned ?? 0
                const balance = summary?.balance_due
                const statusLabel = CLIENT_EVENT_STATUS_OPTIONS.find((option) => option.value === event.status)?.label
                return (
                  <tr key={event.id} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <Link href={`/admin/clientes/${event.id}`} className="font-medium hover:text-primary">
                        {event.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {event.profiles?.full_name ?? 'Sin nombre'} · {CATEGORY_LABELS[event.category]}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(event.event_date)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{event.packages?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-1.5 w-16 overflow-hidden rounded-full bg-muted"
                          role="progressbar"
                          aria-label={`Ensayos de ${event.title}`}
                          aria-valuemin={0}
                          aria-valuemax={planned}
                          aria-valuenow={done}
                        >
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${planned ? Math.min(100, (done / planned) * 100) : 0}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {done}/{planned}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {balance === null || balance === undefined ? (
                        <span className="text-muted-foreground">—</span>
                      ) : balance > 0 ? (
                        formatCurrency(balance)
                      ) : (
                        <StatusBadge tone="on">Liquidado</StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge tone={event.status === 'en_proceso' ? 'on' : 'off'}>{statusLabel}</StatusBadge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

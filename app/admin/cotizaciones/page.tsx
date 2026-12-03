import { Mail, MessageCircle, UserPlus } from 'lucide-react'
import Link from 'next/link'
import { EmptyState, PageHeader } from '@/components/admin/page-header'
import { StatusSelect } from '@/components/admin/status-select'
import { StatusTabs } from '@/components/admin/status-tabs'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/admin/auth'
import {
  CATEGORY_LABELS,
  SCHOOL_LEVEL_LABELS,
  formatDate,
  formatDateTime,
  whatsappLink,
} from '@/lib/format'
import { updateLeadStatus } from '../leads-actions'

const STATUS_OPTIONS = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'cerrado', label: 'Cerrado (contrató)' },
  { value: 'descartado', label: 'Descartado' },
]

// Categorías que se convierten en un evento de cliente con portal.
const CLIENT_EVENT_CATEGORIES = ['xv_anos', 'bodas', 'graduaciones']

export default async function QuoteRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>
}) {
  const { estado = 'todos' } = await searchParams
  const { supabase } = await requireAdmin()

  let query = supabase.from('quote_requests').select('*').order('created_at', { ascending: false })
  if (estado !== 'todos') query = query.eq('status', estado)

  const [{ data: quotes }, { data: allStatuses }, { data: packages }] = await Promise.all([
    query,
    supabase.from('quote_requests').select('status'),
    supabase.from('packages').select('id, name'),
  ])

  const counts = (allStatuses ?? []).reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1
    return acc
  }, {})
  const packageNames = new Map((packages ?? []).map((pkg) => [pkg.id, pkg.name]))

  return (
    <>
      <PageHeader
        title="Cotizaciones"
        description="Solicitudes enviadas desde las páginas de XV años, bodas y graduaciones."
      />
      <StatusTabs
        basePath="/admin/cotizaciones"
        current={estado}
        tabs={[
          { value: 'todos', label: 'Todas', count: allStatuses?.length ?? 0 },
          ...STATUS_OPTIONS.map((option) => ({ ...option, count: counts[option.value] ?? 0 })),
        ]}
      />

      {!quotes?.length ? (
        <EmptyState>No hay cotizaciones en este estado.</EmptyState>
      ) : (
        <ul className="grid gap-4">
          {quotes.map((quote) => {
            const packageName = quote.package_of_interest
              ? (packageNames.get(quote.package_of_interest) ?? quote.package_of_interest)
              : 'Por definir'
            const details: [string, string][] = [
              ['Categoría', CATEGORY_LABELS[quote.category] ?? quote.category],
              ['Fecha tentativa', formatDate(quote.tentative_date)],
              ['Paquete de interés', packageName],
            ]
            if (quote.category === 'graduaciones') {
              details.push(
                ['Escuela', quote.school_name ?? '—'],
                ['Nivel', quote.school_level ? SCHOOL_LEVEL_LABELS[quote.school_level] : '—'],
                ['Grupo', quote.group_name ?? '—'],
                ['Alumnos', quote.student_count?.toString() ?? '—']
              )
            }

            return (
              <li key={quote.id}>
                <article className="rounded-lg border border-border bg-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="grid gap-1">
                      <h2 className="font-medium">{quote.full_name}</h2>
                      <p className="text-xs text-muted-foreground">Recibida {formatDateTime(quote.created_at)}</p>
                    </div>
                    <StatusSelect
                      action={updateLeadStatus.bind(null, 'quote_requests', quote.id)}
                      value={quote.status}
                      options={STATUS_OPTIONS}
                      label={`Estado de la cotización de ${quote.full_name}`}
                    />
                  </div>

                  <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    {details.map(([term, value]) => (
                      <div key={term}>
                        <dt className="text-xs text-muted-foreground">{term}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>

                  {quote.message && (
                    <p className="mt-4 rounded-md bg-muted/50 px-3 py-2 text-sm whitespace-pre-line text-muted-foreground">
                      {quote.message}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={whatsappLink(
                        quote.phone,
                        `Hola ${quote.full_name.split(' ')[0]}, te escribimos de K’PITAL Dance sobre tu cotización.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    >
                      <MessageCircle aria-hidden="true" />
                      WhatsApp {quote.phone}
                    </a>
                    {quote.email && (
                      <a href={`mailto:${quote.email}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                        <Mail aria-hidden="true" />
                        {quote.email}
                      </a>
                    )}
                    {CLIENT_EVENT_CATEGORIES.includes(quote.category) && (
                      <Link
                        href={`/admin/clientes/nuevo?cotizacion=${quote.id}`}
                        className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                      >
                        <UserPlus aria-hidden="true" />
                        Convertir en cliente
                      </Link>
                    )}
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

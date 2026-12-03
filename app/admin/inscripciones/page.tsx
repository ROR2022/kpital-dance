import { MessageCircle } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/admin/page-header'
import { StatusSelect } from '@/components/admin/status-select'
import { StatusTabs } from '@/components/admin/status-tabs'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/admin/auth'
import { formatDateTime, whatsappLink } from '@/lib/format'
import { updateLeadStatus } from '../leads-actions'

const STATUS_OPTIONS = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'inscrito', label: 'Inscrito' },
  { value: 'descartado', label: 'Descartado' },
]

export default async function EnrollmentRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>
}) {
  const { estado = 'todos' } = await searchParams
  const { supabase } = await requireAdmin()

  let query = supabase
    .from('class_enrollment_requests')
    .select('*, disciplines(name)')
    .order('created_at', { ascending: false })
  if (estado !== 'todos') query = query.eq('status', estado)

  const [{ data: requests }, { data: allStatuses }] = await Promise.all([
    query,
    supabase.from('class_enrollment_requests').select('status'),
  ])
  const counts = (allStatuses ?? []).reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <>
      <PageHeader
        title="Inscripciones a clases"
        description="Personas que pidieron inscribirse desde /clases-de-baile."
      />
      <StatusTabs
        basePath="/admin/inscripciones"
        current={estado}
        tabs={[
          { value: 'todos', label: 'Todas', count: allStatuses?.length ?? 0 },
          ...STATUS_OPTIONS.map((option) => ({ ...option, count: counts[option.value] ?? 0 })),
        ]}
      />

      {!requests?.length ? (
        <EmptyState>No hay inscripciones en este estado.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <caption className="sr-only">Solicitudes de inscripción</caption>
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wider text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Nombre</th>
                <th scope="col" className="px-4 py-3 font-medium">Disciplina</th>
                <th scope="col" className="px-4 py-3 font-medium">Recibida</th>
                <th scope="col" className="px-4 py-3 font-medium">Contacto</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id} className="border-b border-border last:border-b-0">
                  <td className="px-4 py-3 font-medium">
                    {request.full_name}
                    {request.message && (
                      <p className="mt-1 text-xs font-normal text-muted-foreground">{request.message}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{request.disciplines?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDateTime(request.created_at)}</td>
                  <td className="px-4 py-3">
                    <a
                      href={whatsappLink(
                        request.phone,
                        `Hola ${request.full_name.split(' ')[0]}, te escribimos de K’PITAL Dance sobre tu inscripción${request.disciplines?.name ? ` a ${request.disciplines.name}` : ''}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    >
                      <MessageCircle aria-hidden="true" />
                      {request.phone}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <StatusSelect
                      action={updateLeadStatus.bind(null, 'class_enrollment_requests', request.id)}
                      value={request.status}
                      options={STATUS_OPTIONS}
                      label={`Estado de la inscripción de ${request.full_name}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

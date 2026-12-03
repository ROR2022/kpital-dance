import { PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { clientEventFields } from '@/lib/admin/client-event-fields'
import { loadPackageOptions, toFormValues } from '@/lib/admin/queries'
import { CATEGORY_LABELS } from '@/lib/format'
import { NewClientEventForm } from './new-client-event-form'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function NewClientEventPage({
  searchParams,
}: {
  searchParams: Promise<{ cotizacion?: string }>
}) {
  const { cotizacion } = await searchParams
  const { supabase } = await requireAdmin()

  const [{ data: clients }, packageOptions, { data: quote }] = await Promise.all([
    supabase.from('profiles').select('id, full_name, phone').eq('role', 'client').order('full_name'),
    loadPackageOptions(),
    cotizacion && UUID_PATTERN.test(cotizacion)
      ? supabase.from('quote_requests').select('*').eq('id', cotizacion).maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  const initialValues: Record<string, string> = { client_mode: 'new', ...toFormValues(clientEventFields) }
  if (quote) {
    const isPackageId = packageOptions.some((option) => option.value === quote.package_of_interest)
    Object.assign(initialValues, {
      quote_id: quote.id,
      client_full_name: quote.full_name,
      client_phone: quote.phone,
      client_email: quote.email ?? '',
      category: ['xv_anos', 'bodas', 'graduaciones'].includes(quote.category) ? quote.category : '',
      event_date: quote.tentative_date ?? '',
      package_id: isPackageId ? quote.package_of_interest : '',
      title:
        quote.category === 'graduaciones' && quote.school_name
          ? `Graduación ${quote.school_name}${quote.group_name ? ` ${quote.group_name}` : ''}`
          : `${CATEGORY_LABELS[quote.category] ?? 'Evento'} de ${quote.full_name.split(' ')[0]}`,
    })
  }

  return (
    <>
      <PageHeader
        title="Nuevo cliente y evento"
        description={
          quote
            ? `Datos precargados de la cotización de ${quote.full_name}. Al guardar, la cotización se marca como «Cerrado».`
            : 'Crea la cuenta del cliente (o elige uno existente) y su evento. El cliente verá el avance en su portal.'
        }
        backHref="/admin/clientes"
        backLabel="Clientes y eventos"
      />
      <Panel>
        <NewClientEventForm
          clients={(clients ?? []).map((client) => ({
            value: client.id,
            label: [client.full_name ?? 'Sin nombre', client.phone].filter(Boolean).join(' · '),
          }))}
          packageOptions={packageOptions}
          initialValues={initialValues}
          siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ''}
        />
      </Panel>
    </>
  )
}

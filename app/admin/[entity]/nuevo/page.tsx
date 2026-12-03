import { notFound } from 'next/navigation'
import { EntityForm } from '@/components/admin/entity-form'
import { PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { getEntity } from '@/lib/admin/entities'
import { loadRelationOptions, toFormValues } from '@/lib/admin/queries'
import { saveEntity } from '../../actions'

export default async function NewEntityPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity: slug } = await params
  const entity = getEntity(slug)
  if (!entity) notFound()

  await requireAdmin()
  const relationOptions = await loadRelationOptions(entity.fields)

  return (
    <>
      <PageHeader
        title={`${entity.gender === 'f' ? 'Nueva' : 'Nuevo'} ${entity.singular}`}
        backHref={`/admin/${slug}`}
        backLabel={entity.plural}
      />
      <Panel>
        <EntityForm
          fields={entity.fields}
          action={saveEntity.bind(null, slug, null)}
          initialValues={toFormValues(entity.fields)}
          relationOptions={relationOptions}
          submitLabel="Crear"
          cancelHref={`/admin/${slug}`}
        />
      </Panel>
    </>
  )
}

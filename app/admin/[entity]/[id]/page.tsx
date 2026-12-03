import { notFound } from 'next/navigation'
import { DeleteButton } from '@/components/admin/delete-button'
import { EntityForm } from '@/components/admin/entity-form'
import { PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { getEntity, type Row } from '@/lib/admin/entities'
import { loadRelationOptions, toFormValues } from '@/lib/admin/queries'
import { deleteEntity, saveEntity } from '../../actions'

type AnyTable = 'venues'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function EditEntityPage({
  params,
}: {
  params: Promise<{ entity: string; id: string }>
}) {
  const { entity: slug, id } = await params
  const entity = getEntity(slug)
  if (!entity || !UUID_PATTERN.test(id)) notFound()

  const { supabase } = await requireAdmin()
  const [{ data }, relationOptions] = await Promise.all([
    supabase
      .from(entity.table as AnyTable)
      .select('*')
      .eq('id', id)
      .maybeSingle(),
    loadRelationOptions(entity.fields),
  ])
  if (!data) notFound()

  const row = data as unknown as Row
  const title = entity.columns[0].value(row)

  return (
    <>
      <PageHeader
        title={title}
        description={`Editar ${entity.singular}`}
        backHref={`/admin/${slug}`}
        backLabel={entity.plural}
        actions={
          <DeleteButton
            action={deleteEntity.bind(null, slug, id)}
            confirmMessage={`¿Eliminar «${title}»? Esta acción no se puede deshacer.`}
          />
        }
      />
      <Panel>
        <EntityForm
          fields={entity.fields}
          action={saveEntity.bind(null, slug, id)}
          initialValues={toFormValues(entity.fields, row)}
          relationOptions={relationOptions}
          submitLabel="Guardar cambios"
          cancelHref={`/admin/${slug}`}
        />
      </Panel>
    </>
  )
}

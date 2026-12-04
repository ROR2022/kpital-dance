import { notFound } from 'next/navigation'
import { DeleteButton } from '@/components/admin/delete-button'
import { EntityForm } from '@/components/admin/entity-form'
import { InstructorAccess } from '@/components/admin/instructor-access'
import { PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { getEntity, type Row } from '@/lib/admin/entities'
import { loadRelationOptions, toFormValues } from '@/lib/admin/queries'
import { createServiceClient } from '@/lib/supabase/admin'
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

  // Instructores: correo de su cuenta de acceso (vive en auth.users, solo con service role).
  let accountEmail: string | null = null
  if (entity.table === 'instructors' && typeof row.profile_id === 'string') {
    const { data: account } = await createServiceClient().auth.admin.getUserById(row.profile_id)
    accountEmail = account.user?.email ?? null
  }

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
      {entity.table === 'instructors' && (
        <Panel
          title="Acceso al área de instructor"
          description="Con cuenta, el instructor ve su agenda de clases y los ensayos que tiene asignados."
          className="mt-6"
        >
          <InstructorAccess
            instructorId={id}
            accountEmail={accountEmail}
            siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ''}
          />
        </Panel>
      )}
    </>
  )
}

import { PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { NewUserForm } from './new-user-form'

export default async function NewUserPage() {
  await requireAdmin()

  return (
    <>
      <PageHeader
        title="Nuevo usuario"
        description="Crea una cuenta de acceso con el rol que corresponda (administrador, instructor o cliente)."
        backHref="/admin/usuarios"
        backLabel="Usuarios y accesos"
      />
      <Panel>
        <NewUserForm siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ''} />
      </Panel>
    </>
  )
}

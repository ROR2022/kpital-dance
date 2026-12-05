import { notFound } from 'next/navigation'
import { PageHeader, Panel } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/auth'
import { ROLE_LABELS, type UserRole } from '@/lib/admin/user-roles'
import { createServiceClient } from '@/lib/supabase/admin'
import { UserAccess } from './user-access'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID_PATTERN.test(id)) notFound()

  const { supabase, user: actingUser } = await requireAdmin()
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, full_name, phone, created_at, status')
    .eq('id', id)
    .maybeSingle()
  if (!profile) notFound()

  const service = createServiceClient()
  const { data: account } = await service.auth.admin.getUserById(id)

  return (
    <>
      <PageHeader
        title={profile.full_name ?? 'Sin nombre'}
        description={`${ROLE_LABELS[profile.role as UserRole] ?? profile.role} · ${account.user?.email ?? '—'}`}
        backHref="/admin/usuarios"
        backLabel="Usuarios y accesos"
      />
      <Panel>
        <UserAccess
          userId={id}
          role={profile.role as UserRole}
          phone={profile.phone}
          status={profile.status}
          isSelf={id === actingUser.id}
          siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ''}
        />
      </Panel>
    </>
  )
}

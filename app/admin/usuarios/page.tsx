import { Plus } from 'lucide-react'
import Link from 'next/link'
import { EmptyState, PageHeader, StatusBadge } from '@/components/admin/page-header'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/admin/auth'
import { ROLE_LABELS, type UserRole } from '@/lib/admin/user-roles'
import { formatDateTime } from '@/lib/format'
import { createServiceClient } from '@/lib/supabase/admin'
import { activateUser } from './actions'

const ROLE_BADGE: Record<UserRole, 'on' | 'warn' | 'off'> = {
  admin: 'warn',
  instructor: 'on',
  client: 'off',
}

const ACCOUNT_STATUS_LABELS: Record<string, string> = {
  activo: 'Activo',
  pendiente: 'Pendiente',
  suspendido: 'Suspendido',
}

const ACCOUNT_STATUS_BADGE: Record<string, 'on' | 'warn' | 'off'> = {
  activo: 'on',
  pendiente: 'warn',
  suspendido: 'off',
}

export default async function UsersPage() {
  const { supabase } = await requireAdmin()
  const service = createServiceClient()

  const [{ data: profiles }, { data: usersPage }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, role, full_name, phone, created_at, status')
      .order('created_at', { ascending: false }),
    service.auth.admin.listUsers({ perPage: 1000 }),
  ])

  const emailById = new Map(usersPage?.users.map((user) => [user.id, user.email ?? '—']))
  const rows = profiles ?? []

  return (
    <>
      <PageHeader
        title="Usuarios y accesos"
        description="Cuentas con acceso al sitio: administradores, instructores y clientes."
        actions={
          <Link href="/admin/usuarios/nuevo" className={buttonVariants({ size: 'lg' })}>
            <Plus aria-hidden="true" />
            Nuevo usuario
          </Link>
        }
      />

      {rows.length === 0 ? (
        <EmptyState>Todavía no hay cuentas. Crea la primera con «Nuevo usuario».</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Usuarios</caption>
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wider text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Nombre
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Correo
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Rol
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Estado
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Teléfono
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Alta
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-3 align-middle">
                    <Link href={`/admin/usuarios/${row.id}`} className="font-medium hover:text-primary">
                      {row.full_name ?? 'Sin nombre'}
                    </Link>
                  </td>
                  <td className="px-4 py-3 align-middle font-mono text-xs text-muted-foreground">
                    {emailById.get(row.id) ?? '—'}
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <StatusBadge tone={ROLE_BADGE[row.role as UserRole]}>
                      {ROLE_LABELS[row.role as UserRole] ?? row.role}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <div className="flex items-center gap-2">
                      <StatusBadge tone={ACCOUNT_STATUS_BADGE[row.status] ?? 'off'}>
                        {ACCOUNT_STATUS_LABELS[row.status] ?? row.status}
                      </StatusBadge>
                      {row.status === 'pendiente' && (
                        <form
                          action={async () => {
                            'use server'
                            await activateUser(row.id)
                          }}
                        >
                          <button
                            type="submit"
                            className="text-xs font-medium text-primary underline underline-offset-4 hover:no-underline"
                          >
                            Activar
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-middle text-muted-foreground">{row.phone ?? '—'}</td>
                  <td className="px-4 py-3 align-middle text-muted-foreground">
                    {row.created_at ? formatDateTime(row.created_at) : '—'}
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

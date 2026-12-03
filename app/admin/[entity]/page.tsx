import { Pencil, Plus } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DeleteButton } from '@/components/admin/delete-button'
import { EmptyState, PageHeader, StatusBadge } from '@/components/admin/page-header'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/admin/auth'
import { getEntity, type Row } from '@/lib/admin/entities'
import { deleteEntity } from '../actions'

type AnyTable = 'venues'

export default async function EntityListPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity: slug } = await params
  const entity = getEntity(slug)
  if (!entity) notFound()

  const { supabase } = await requireAdmin()
  let query = supabase.from(entity.table as AnyTable).select(entity.select)
  for (const order of entity.orderBy) {
    query = query.order(order.column as 'name', { ascending: order.ascending ?? true })
  }
  const { data, error } = await query
  const rows = (data ?? []) as unknown as Row[]
  const newLabel = `${entity.gender === 'f' ? 'Nueva' : 'Nuevo'} ${entity.singular}`

  return (
    <>
      <PageHeader
        title={entity.plural}
        description={entity.description}
        actions={
          <Link href={`/admin/${slug}/nuevo`} className={buttonVariants({ size: 'lg' })}>
            <Plus aria-hidden="true" />
            {newLabel}
          </Link>
        }
      />

      {error && (
        <p role="alert" className="mb-6 text-sm text-destructive">
          No se pudo cargar la lista: {error.message}
        </p>
      )}

      {rows.length === 0 ? (
        <EmptyState>Todavía no hay registros. Crea el primero con «{newLabel}».</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">{entity.plural}</caption>
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wider text-muted-foreground uppercase">
              <tr>
                {entity.columns.map((column) => (
                  <th key={column.label} scope="col" className="px-4 py-3 font-medium">
                    {column.label}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const id = String(row.id)
                const title = entity.columns[0].value(row)
                return (
                  <tr key={id} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                    {entity.columns.map((column, index) => {
                      const value = column.value(row)
                      return (
                        <td key={column.label} className="px-4 py-3 align-middle">
                          {column.badge ? (
                            <StatusBadge tone={column.badge(row)}>{value}</StatusBadge>
                          ) : index === 0 ? (
                            <Link href={`/admin/${slug}/${id}`} className="font-medium hover:text-primary">
                              {value}
                            </Link>
                          ) : (
                            <span className="text-muted-foreground">{value}</span>
                          )}
                        </td>
                      )
                    })}
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link
                          href={`/admin/${slug}/${id}`}
                          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                          aria-label={`Editar ${title}`}
                          title="Editar"
                        >
                          <Pencil aria-hidden="true" />
                        </Link>
                        <DeleteButton
                          compact
                          label={`Eliminar ${title}`}
                          action={deleteEntity.bind(null, slug, id)}
                          confirmMessage={`¿Eliminar «${title}»? Esta acción no se puede deshacer.`}
                        />
                      </div>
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

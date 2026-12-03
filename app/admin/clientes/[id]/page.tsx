import { ExternalLink, FileText, MessageCircle, PlayCircle } from 'lucide-react'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { DeleteButton } from '@/components/admin/delete-button'
import { EntityForm } from '@/components/admin/entity-form'
import { EmptyState, PageHeader, Panel, StatusBadge } from '@/components/admin/page-header'
import { StatusSelect } from '@/components/admin/status-select'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/admin/auth'
import {
  CLIENT_EVENT_STATUS_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  REHEARSAL_STATUS_OPTIONS,
  clientEventEditFields,
  musicFields,
  paymentFields,
  rehearsalFields,
  videoFields,
} from '@/lib/admin/client-event-fields'
import { loadPackageOptions, loadRelationOptions, toFormValues } from '@/lib/admin/queries'
import {
  BUSINESS_TIME_ZONE,
  CATEGORY_LABELS,
  formatCurrency,
  formatDate,
  formatDateTime,
  whatsappLink,
} from '@/lib/format'
import { createServiceClient } from '@/lib/supabase/admin'
import {
  addEventRecord,
  deleteClientEvent,
  deleteEventRecord,
  setRehearsalStatus,
  updateClientEvent,
} from '../actions'
import { ContractUpload } from './contract-upload'
import { ResetPassword } from './reset-password'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function ClientEventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID_PATTERN.test(id)) notFound()

  const { supabase } = await requireAdmin()
  const { data: event } = await supabase
    .from('client_events')
    .select('*, profiles(full_name, phone), packages(name, price)')
    .eq('id', id)
    .maybeSingle()
  if (!event) notFound()

  const [
    { data: summary },
    { data: rehearsals },
    { data: payments },
    { data: contracts },
    { data: music },
    { data: videos },
    relationOptions,
    packageOptions,
    { data: clientUser },
  ] = await Promise.all([
    supabase.from('client_event_summary').select('*').eq('client_event_id', id).maybeSingle(),
    supabase
      .from('rehearsals')
      .select('*, instructors(full_name), venues(name)')
      .eq('client_event_id', id)
      .order('scheduled_at'),
    supabase.from('payments').select('*').eq('client_event_id', id).order('paid_at', { ascending: false }),
    supabase.from('contracts').select('*').eq('client_event_id', id).order('uploaded_at', { ascending: false }),
    supabase.from('music_selections').select('*').eq('client_event_id', id).order('created_at'),
    supabase.from('rehearsal_videos').select('*').eq('client_event_id', id).order('created_at', { ascending: false }),
    loadRelationOptions(rehearsalFields),
    loadPackageOptions(),
    createServiceClient().auth.admin.getUserById(event.client_id),
  ])

  // URLs firmadas (1 h) para ver los PDF del bucket privado.
  const signedUrls = new Map<string, string>()
  if (contracts?.length) {
    const { data } = await supabase.storage.from('contracts').createSignedUrls(
      contracts.map((contract) => contract.storage_path),
      3600
    )
    for (const item of data ?? []) if (item.path && item.signedUrl) signedUrls.set(item.path, item.signedUrl)
  }

  const clientEmail = clientUser?.user?.email ?? ''
  const clientName = event.profiles?.full_name ?? 'Cliente'
  const clientPhone = event.profiles?.phone
  const done = summary?.rehearsals_done ?? 0
  const planned = event.total_rehearsals_planned
  const progress = planned ? Math.min(100, Math.round((done / planned) * 100)) : 0
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TIME_ZONE }).format(new Date())
  const rehearsalOptions = (rehearsals ?? []).map((rehearsal) => ({
    value: rehearsal.id,
    label: formatDateTime(rehearsal.scheduled_at),
  }))
  const statusLabel = CLIENT_EVENT_STATUS_OPTIONS.find((option) => option.value === event.status)?.label

  return (
    <>
      <PageHeader
        title={event.title}
        description={`${clientName} · ${CATEGORY_LABELS[event.category]} · ${formatDate(event.event_date)}`}
        backHref="/admin/clientes"
        backLabel="Clientes y eventos"
        actions={
          <DeleteButton
            action={deleteClientEvent.bind(null, id)}
            label="Eliminar evento"
            confirmMessage={`¿Eliminar «${event.title}» con todos sus ensayos, pagos, contratos, música y videos? La cuenta del cliente se conserva.`}
          />
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Ensayos">
          <p className="font-serif text-3xl">
            {done}
            <span className="text-lg text-muted-foreground">/{planned}</span>
          </p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Progreso de ensayos"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        </StatCard>
        <StatCard label="Pagos">
          <p className="font-serif text-3xl">{formatCurrency(summary?.paid_amount ?? 0)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {event.packages?.price != null ? (
              <>
                de {formatCurrency(event.packages.price)} · saldo{' '}
                <span className="text-foreground">{formatCurrency(summary?.balance_due ?? event.packages.price)}</span>
              </>
            ) : (
              'Sin paquete asignado'
            )}
          </p>
        </StatCard>
        <StatCard label="Próximo ensayo">
          <p className="font-serif text-xl">
            {summary?.next_rehearsal_at ? formatDateTime(summary.next_rehearsal_at) : 'Sin programar'}
          </p>
          <div className="mt-2">
            <StatusBadge tone={event.status === 'en_proceso' ? 'on' : 'off'}>{statusLabel}</StatusBadge>
          </div>
        </StatCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="grid min-w-0 content-start gap-6">
          {/* ── Ensayos ── */}
          <Panel title="Ensayos" description="Al marcar un ensayo como completado, avanza la barra del portal del cliente.">
            {rehearsals?.length ? (
              <ul className="mb-6 divide-y divide-border rounded-lg border border-border">
                {rehearsals.map((rehearsal) => (
                  <li key={rehearsal.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="grid gap-0.5 text-sm">
                      <span className="font-medium">{formatDateTime(rehearsal.scheduled_at)}</span>
                      <span className="text-xs text-muted-foreground">
                        {[rehearsal.instructors?.full_name, rehearsal.venues?.name, rehearsal.notes]
                          .filter(Boolean)
                          .join(' · ') || 'Sin instructor ni sede asignados'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusSelect
                        action={setRehearsalStatus.bind(null, id, rehearsal.id)}
                        value={rehearsal.status}
                        options={REHEARSAL_STATUS_OPTIONS}
                        label={`Estado del ensayo del ${formatDateTime(rehearsal.scheduled_at)}`}
                      />
                      <DeleteButton
                        compact
                        label="Eliminar ensayo"
                        action={deleteEventRecord.bind(null, 'rehearsals', id, rehearsal.id)}
                        confirmMessage="¿Eliminar este ensayo?"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mb-6">
                <EmptyState>Aún no hay ensayos programados.</EmptyState>
              </div>
            )}
            <h3 className="mb-3 text-sm font-medium">Programar ensayo</h3>
            <EntityForm
              compact
              idPrefix="rehearsal-"
              fields={rehearsalFields}
              action={addEventRecord.bind(null, 'rehearsals', id)}
              initialValues={toFormValues(rehearsalFields)}
              relationOptions={relationOptions}
              submitLabel="Agregar ensayo"
            />
          </Panel>

          {/* ── Pagos ── */}
          <Panel title="Pagos" description="Abonos registrados; el saldo se calcula contra el precio del paquete.">
            {payments?.length ? (
              <ul className="mb-6 divide-y divide-border rounded-lg border border-border">
                {payments.map((payment) => (
                  <li key={payment.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span>
                      <span className="font-medium">{formatCurrency(payment.amount)}</span>
                      <span className="text-muted-foreground">
                        {' '}
                        · {formatDate(payment.paid_at)}
                        {payment.method &&
                          ` · ${PAYMENT_METHOD_OPTIONS.find((option) => option.value === payment.method)?.label ?? payment.method}`}
                      </span>
                    </span>
                    <DeleteButton
                      compact
                      label="Eliminar pago"
                      action={deleteEventRecord.bind(null, 'payments', id, payment.id)}
                      confirmMessage={`¿Eliminar el pago de ${formatCurrency(payment.amount)}?`}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mb-6">
                <EmptyState>Aún no hay pagos registrados.</EmptyState>
              </div>
            )}
            <h3 className="mb-3 text-sm font-medium">Registrar pago</h3>
            <EntityForm
              compact
              idPrefix="payment-"
              fields={paymentFields}
              action={addEventRecord.bind(null, 'payments', id)}
              initialValues={{ ...toFormValues(paymentFields), paid_at: today, method: 'transferencia' }}
              relationOptions={{}}
              submitLabel="Registrar pago"
            />
          </Panel>

          {/* ── Música ── */}
          <Panel title="Música" description="Canciones elegidas para el montaje.">
            {music?.length ? (
              <ul className="mb-6 divide-y divide-border rounded-lg border border-border">
                {music.map((song) => (
                  <li key={song.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span className="grid gap-0.5">
                      <span className="font-medium">{song.title}</span>
                      {song.notes && <span className="text-xs text-muted-foreground">{song.notes}</span>}
                    </span>
                    <span className="flex items-center gap-1">
                      {song.reference_url && (
                        <a
                          href={song.reference_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                          aria-label={`Escuchar ${song.title}`}
                        >
                          <ExternalLink aria-hidden="true" />
                        </a>
                      )}
                      <DeleteButton
                        compact
                        label={`Eliminar ${song.title}`}
                        action={deleteEventRecord.bind(null, 'music_selections', id, song.id)}
                        confirmMessage={`¿Eliminar «${song.title}»?`}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mb-6">
                <EmptyState>Sin canciones todavía.</EmptyState>
              </div>
            )}
            <EntityForm
              compact
              idPrefix="music-"
              fields={musicFields}
              action={addEventRecord.bind(null, 'music_selections', id)}
              initialValues={toFormValues(musicFields)}
              relationOptions={{}}
              submitLabel="Agregar canción"
            />
          </Panel>

          {/* ── Videos ── */}
          <Panel title="Videos de ensayo" description="Se suben a Cloudinary y el cliente los ve en su portal.">
            {videos?.length ? (
              <ul className="mb-6 divide-y divide-border rounded-lg border border-border">
                {videos.map((video) => (
                  <li key={video.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <a
                      href={video.cloudinary_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 hover:text-primary"
                    >
                      <PlayCircle aria-hidden="true" className="size-4 text-primary" />
                      {video.title || 'Video sin título'}
                    </a>
                    <DeleteButton
                      compact
                      label="Eliminar video"
                      action={deleteEventRecord.bind(null, 'rehearsal_videos', id, video.id)}
                      confirmMessage="¿Quitar este video del portal del cliente?"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mb-6">
                <EmptyState>Sin videos todavía.</EmptyState>
              </div>
            )}
            <EntityForm
              compact
              idPrefix="video-"
              fields={videoFields}
              action={addEventRecord.bind(null, 'rehearsal_videos', id)}
              initialValues={toFormValues(videoFields)}
              relationOptions={{ rehearsal_id: rehearsalOptions }}
              submitLabel="Agregar video"
            />
          </Panel>
        </div>

        <div className="grid content-start gap-6">
          {/* ── Cliente ── */}
          <Panel title="Cliente">
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Nombre</dt>
                <dd>{clientName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Usuario del portal</dt>
                <dd className="break-all">{clientEmail || '—'}</dd>
              </div>
              {clientPhone && (
                <div>
                  <dt className="text-xs text-muted-foreground">Teléfono</dt>
                  <dd>
                    <a
                      href={whatsappLink(clientPhone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-primary"
                    >
                      <MessageCircle aria-hidden="true" className="size-4" />
                      {clientPhone}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            <div className="mt-4">
              <ResetPassword clientId={event.client_id} email={clientEmail} />
            </div>
          </Panel>

          {/* ── Contrato ── */}
          <Panel title="Contrato">
            {contracts?.length ? (
              <ul className="mb-4 grid gap-2">
                {contracts.map((contract) => {
                  const fileName = contract.storage_path.split('/').pop()?.replace(/^\d+-/, '') ?? 'contrato.pdf'
                  const url = signedUrls.get(contract.storage_path)
                  return (
                    <li key={contract.id} className="flex items-center justify-between gap-2 text-sm">
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-w-0 items-center gap-2 hover:text-primary"
                        >
                          <FileText aria-hidden="true" className="size-4 shrink-0 text-primary" />
                          <span className="truncate">{fileName}</span>
                        </a>
                      ) : (
                        <span className="truncate text-muted-foreground">{fileName} (no disponible)</span>
                      )}
                      <DeleteButton
                        compact
                        label={`Eliminar ${fileName}`}
                        action={deleteEventRecord.bind(null, 'contracts', id, contract.id)}
                        confirmMessage={`¿Eliminar el contrato «${fileName}»?`}
                      />
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-muted-foreground">Sin contrato todavía.</p>
            )}
            <ContractUpload eventId={id} />
          </Panel>

          {/* ── Datos del evento ── */}
          <Panel title="Datos del evento">
            <EntityForm
              compact
              singleColumn
              idPrefix="event-"
              fields={clientEventEditFields}
              action={updateClientEvent.bind(null, id)}
              initialValues={toFormValues(clientEventEditFields, event)}
              relationOptions={{ package_id: packageOptions }}
              submitLabel="Guardar cambios"
            />
          </Panel>
        </div>
      </div>
    </>
  )
}

function StatCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="mb-2 text-xs tracking-widest text-muted-foreground uppercase">{label}</p>
      {children}
    </div>
  )
}

'use client'

import { CheckCircle2, Copy, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { FormField } from '@/components/admin/entity-form'
import { FormMessage, SubmitButton } from '@/components/admin/form-controls'
import { TempPasswordField } from '@/components/admin/temp-password-field'
import { Button, buttonVariants } from '@/components/ui/button'
import { clientEventFields } from '@/lib/admin/client-event-fields'
import type { FieldConfig, FieldOption } from '@/lib/admin/entities'
import { cn } from '@/lib/utils'
import { type CreateClientEventState, createClientEvent } from '../actions'

interface NewClientEventFormProps {
  clients: FieldOption[]
  packageOptions: FieldOption[]
  initialValues: Record<string, string>
  siteUrl: string
}

const newClientFields: FieldConfig[] = [
  { name: 'client_full_name', label: 'Nombre completo', type: 'text', required: true },
  { name: 'client_phone', label: 'Teléfono / WhatsApp', type: 'text', placeholder: '55 1234 5678' },
  {
    name: 'client_email',
    label: 'Correo (será su usuario)',
    type: 'text',
    required: true,
    placeholder: 'cliente@correo.com',
    fullWidth: true,
  },
]

export function NewClientEventForm({ clients, packageOptions, initialValues, siteUrl }: NewClientEventFormProps) {
  const [state, formAction] = useActionState(createClientEvent, {} as CreateClientEventState)
  const values = state.values ?? initialValues
  const [mode, setMode] = useState(values.client_mode === 'existing' ? 'existing' : 'new')

  if (state.ok && state.credentials && state.eventId) {
    return <CredentialsNotice credentials={state.credentials} eventId={state.eventId} siteUrl={siteUrl} phone={values.client_phone} />
  }

  return (
    <form action={formAction} noValidate className="grid gap-8">
      <input type="hidden" name="quote_id" defaultValue={values.quote_id ?? ''} />
      <FormMessage message={state.message} />

      <fieldset className="grid gap-5">
        <legend className="mb-4 font-serif text-xl">1. Cliente</legend>
        <div role="radiogroup" aria-label="Tipo de cliente" className="flex flex-wrap gap-2">
          {[
            { value: 'new', label: 'Cliente nuevo (crear cuenta)' },
            { value: 'existing', label: 'Cliente existente', disabled: clients.length === 0 },
          ].map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition-colors has-disabled:cursor-not-allowed has-disabled:opacity-50',
                mode === option.value ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'
              )}
            >
              <input
                type="radio"
                name="client_mode"
                value={option.value}
                checked={mode === option.value}
                disabled={option.disabled}
                onChange={() => setMode(option.value)}
                className="accent-primary"
              />
              {option.label}
            </label>
          ))}
        </div>

        {mode === 'existing' ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              key={`client_id:${values.client_id ?? ''}`}
              field={{ name: 'client_id', label: 'Cliente', type: 'relation', required: true }}
              value={values.client_id ?? ''}
              error={state.errors?.client_id}
              options={clients}
            />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {newClientFields.map((field) => (
              <FormField
                key={`${field.name}:${values[field.name] ?? ''}`}
                field={field}
                value={values[field.name] ?? ''}
                error={state.errors?.[field.name]}
              />
            ))}
            <p className="text-xs text-muted-foreground sm:col-span-2">
              Se genera una contraseña temporal que verás una sola vez al guardar, para enviársela al cliente.
            </p>
            <div className="sm:col-span-2">
              <TempPasswordField error={state.errors?.password} />
            </div>
          </div>
        )}
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-4 font-serif text-xl">2. Evento</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          {clientEventFields.map((field) => (
            <FormField
              key={`${field.name}:${values[field.name] ?? ''}`}
              field={field}
              value={values[field.name] ?? ''}
              error={state.errors?.[field.name]}
              options={field.name === 'package_id' ? packageOptions : field.options}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex gap-3">
        <SubmitButton size="lg" pendingLabel="Creando…">
          Crear cliente y evento
        </SubmitButton>
        <Link href="/admin/clientes" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
          Cancelar
        </Link>
      </div>
    </form>
  )
}

function CredentialsNotice({
  credentials,
  eventId,
  siteUrl,
  phone,
}: {
  credentials: { email: string; password: string }
  eventId: string
  siteUrl: string
  phone?: string
}) {
  const [copied, setCopied] = useState(false)
  const message = `¡Hola! Ya puedes consultar el avance de tu evento en K’PITAL Dance.\n\nEntra a ${siteUrl}/login\nUsuario: ${credentials.email}\nContraseña: ${credentials.password}`
  const digits = (phone ?? '').replace(/\D/g, '')
  const waNumber = digits.length === 10 ? `52${digits}` : digits

  return (
    <div role="status" className="grid gap-5">
      <p className="flex items-center gap-2 text-primary">
        <CheckCircle2 aria-hidden="true" className="size-5" />
        Cliente y evento creados.
      </p>
      <div className="grid gap-3 rounded-lg border border-primary/40 bg-primary/5 p-5">
        <p className="text-sm text-muted-foreground">
          Comparte estos datos de acceso con el cliente. <strong className="text-foreground">La contraseña no se volverá a mostrar</strong>{' '}
          (si se pierde, puedes generar otra desde la ficha del evento).
        </p>
        <dl className="grid gap-1 font-mono text-sm">
          <div className="flex gap-2">
            <dt className="text-muted-foreground">Usuario:</dt>
            <dd>{credentials.email}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-muted-foreground">Contraseña:</dt>
            <dd>{credentials.password}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(message)
              setCopied(true)
            }}
          >
            <Copy aria-hidden="true" />
            {copied ? 'Copiado' : 'Copiar mensaje'}
          </Button>
          {waNumber && (
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline' })}
            >
              <MessageCircle aria-hidden="true" />
              Enviar por WhatsApp
            </a>
          )}
        </div>
      </div>
      <Link href={`/admin/clientes/${eventId}`} className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}>
        Ir a la ficha del evento
      </Link>
    </div>
  )
}

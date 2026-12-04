'use client'

import { Copy, KeyRound, UserMinus, UserPlus } from 'lucide-react'
import { useActionState, useState } from 'react'
import { FormMessage, SubmitButton } from '@/components/admin/form-controls'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createInstructorAccount,
  type InstructorAccessState,
  resetInstructorPassword,
  revokeInstructorAccess,
} from '@/app/admin/instructores-actions'

const CONFIRM: Record<string, string> = {
  reset: '¿Generar una contraseña nueva? La actual dejará de funcionar.',
  revoke: '¿Quitar el acceso? Se borra la cuenta; la ficha, horarios y ensayos se conservan.',
}

/** Panel de la ficha del instructor: crear cuenta, nueva contraseña temporal o quitar acceso. */
export function InstructorAccess({
  instructorId,
  accountEmail,
  siteUrl,
}: {
  instructorId: string
  accountEmail: string | null
  siteUrl: string
}) {
  const [state, formAction] = useActionState(
    async (prev: InstructorAccessState, formData: FormData): Promise<InstructorAccessState> => {
      const intent = formData.get('intent')
      if (intent === 'reset') return resetInstructorPassword(instructorId)
      if (intent === 'revoke') return revokeInstructorAccess(instructorId)
      return createInstructorAccount(instructorId, prev, formData)
    },
    {}
  )

  return (
    <div className="grid gap-4">
      {state.credentials && accountEmail ? <Credentials credentials={state.credentials} siteUrl={siteUrl} /> : null}
      <FormMessage message={state.message} />

      {accountEmail ? (
        <form
          action={formAction}
          onSubmit={(event) => {
            const intent = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') ?? ''
            if (CONFIRM[intent] && !window.confirm(CONFIRM[intent])) event.preventDefault()
          }}
          className="grid gap-3"
        >
          <p className="text-sm">
            <span className="text-muted-foreground">Cuenta:</span> <span className="font-mono">{accountEmail}</span>
          </p>
          <p className="text-xs text-muted-foreground">
            Entra en <span className="font-mono">/login</span> y ve sus horarios y ensayos asignados en{' '}
            <span className="font-mono">/instructor</span>.
          </p>
          <div className="flex flex-wrap gap-2">
            <SubmitButton name="intent" value="reset" variant="outline" size="sm" pendingLabel="Procesando…">
              <KeyRound aria-hidden="true" />
              Nueva contraseña temporal
            </SubmitButton>
            <Button type="submit" name="intent" value="revoke" variant="ghost" size="sm" className="text-destructive">
              <UserMinus aria-hidden="true" />
              Quitar acceso
            </Button>
          </div>
        </form>
      ) : (
        <form action={formAction} noValidate className="grid gap-3">
          <p className="text-sm text-muted-foreground">
            Sin cuenta. Créale una para que consulte su agenda de clases y ensayos.
          </p>
          <div className="grid gap-1.5">
            <Label htmlFor="instructor-email">Correo del instructor</Label>
            <Input
              id="instructor-email"
              name="email"
              type="email"
              autoComplete="off"
              defaultValue={state.values?.email ?? ''}
              aria-invalid={state.errors?.email ? true : undefined}
              aria-describedby={state.errors?.email ? 'instructor-email-error' : undefined}
              className="max-w-sm"
            />
            {state.errors?.email && (
              <p id="instructor-email-error" className="text-xs text-destructive">
                {state.errors.email}
              </p>
            )}
          </div>
          <SubmitButton name="intent" value="create" size="sm" className="w-fit" pendingLabel="Creando…">
            <UserPlus aria-hidden="true" />
            Crear cuenta de acceso
          </SubmitButton>
        </form>
      )}
    </div>
  )
}

function Credentials({ credentials, siteUrl }: { credentials: { email: string; password: string }; siteUrl: string }) {
  const [copied, setCopied] = useState(false)
  const message = `¡Hola! Ya puedes consultar tu agenda en K’PITAL Dance.\n\nEntra a ${siteUrl}/login\nUsuario: ${credentials.email}\nContraseña: ${credentials.password}`

  return (
    <div role="status" className="grid gap-3 rounded-lg border border-primary/40 bg-primary/5 p-4">
      <p className="text-sm text-muted-foreground">
        Comparte estos datos con el instructor. <strong className="text-foreground">La contraseña no se volverá a mostrar.</strong>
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
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={async () => {
          await navigator.clipboard.writeText(message)
          setCopied(true)
        }}
      >
        <Copy aria-hidden="true" />
        {copied ? 'Copiado' : 'Copiar mensaje'}
      </Button>
    </div>
  )
}

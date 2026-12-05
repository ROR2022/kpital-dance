'use client'

import { KeyRound, UserMinus, UserPlus } from 'lucide-react'
import { useActionState } from 'react'
import { CredentialsReveal } from '@/components/admin/credentials-reveal'
import { FormMessage, SubmitButton } from '@/components/admin/form-controls'
import { TempPasswordField } from '@/components/admin/temp-password-field'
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
      if (intent === 'reset') return resetInstructorPassword(instructorId, formData)
      if (intent === 'revoke') return revokeInstructorAccess(instructorId)
      return createInstructorAccount(instructorId, prev, formData)
    },
    {}
  )

  return (
    <div className="grid gap-4">
      {state.credentials && accountEmail ? (
        <CredentialsReveal credentials={state.credentials} siteUrl={siteUrl} />
      ) : null}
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
          <TempPasswordField error={state.errors?.password} />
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
          <TempPasswordField error={state.errors?.password} />
          <SubmitButton name="intent" value="create" size="sm" className="w-fit" pendingLabel="Creando…">
            <UserPlus aria-hidden="true" />
            Crear cuenta de acceso
          </SubmitButton>
        </form>
      )}
    </div>
  )
}


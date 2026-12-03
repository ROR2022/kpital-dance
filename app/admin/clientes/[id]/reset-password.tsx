'use client'

import { KeyRound } from 'lucide-react'
import { useActionState } from 'react'
import { FormMessage, SubmitButton } from '@/components/admin/form-controls'
import type { FormState } from '@/lib/admin/form-parse'
import { resetClientPassword } from '../actions'

export function ResetPassword({ clientId, email }: { clientId: string; email: string }) {
  const [state, formAction] = useActionState(
    async () => resetClientPassword(clientId),
    {} as FormState & { password?: string }
  )

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm('¿Generar una contraseña nueva? La actual dejará de funcionar.')) event.preventDefault()
      }}
      className="grid gap-2"
    >
      {state.password ? (
        <p role="status" className="rounded-md border border-primary/40 bg-primary/5 px-3 py-2 font-mono text-sm">
          {email} · <strong>{state.password}</strong>
          <span className="block font-sans text-xs text-muted-foreground">Compártela con el cliente; no se volverá a mostrar.</span>
        </p>
      ) : (
        <SubmitButton variant="outline" size="sm" className="w-fit" pendingLabel="Generando…">
          <KeyRound aria-hidden="true" />
          Nueva contraseña temporal
        </SubmitButton>
      )}
      <FormMessage message={state.message} />
    </form>
  )
}

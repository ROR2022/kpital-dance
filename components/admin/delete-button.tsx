'use client'

import { Trash2 } from 'lucide-react'
import { useActionState } from 'react'
import type { FormState } from '@/lib/admin/form-parse'
import { FormMessage, SubmitButton } from './form-controls'

interface DeleteButtonProps {
  action: () => Promise<FormState | void>
  /** Texto de la confirmación, ej. "¿Eliminar el evento «Gala»?" */
  confirmMessage: string
  label?: string
  compact?: boolean
}

export function DeleteButton({ action, confirmMessage, label = 'Eliminar', compact }: DeleteButtonProps) {
  const [state, formAction] = useActionState(async () => (await action()) ?? {}, {} as FormState)

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault()
      }}
      className="grid gap-2"
    >
      <SubmitButton
        variant="destructive"
        size={compact ? 'icon-sm' : 'default'}
        pendingLabel={compact ? '' : 'Eliminando…'}
        aria-label={compact ? label : undefined}
        title={compact ? label : undefined}
      >
        <Trash2 aria-hidden="true" />
        {!compact && label}
      </SubmitButton>
      <FormMessage message={state.message} />
    </form>
  )
}

'use client'

import { CheckCircle2 } from 'lucide-react'
import { useActionState } from 'react'
import { FormMessage, SubmitButton } from '@/components/admin/form-controls'
import { FieldError } from '@/components/forms/field-error'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FormState } from '@/lib/admin/form-parse'
import { saveSettings } from './actions'

interface SettingsFormProps {
  fields: { key: string; label: string; help: string; placeholder: string }[]
  initialValues: Record<string, string>
}

export function SettingsForm({ fields, initialValues }: SettingsFormProps) {
  const [state, formAction] = useActionState(saveSettings, {} as FormState)
  const values = state.values ?? initialValues

  return (
    <form action={formAction} noValidate className="grid gap-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormMessage message={state.message} />
        {state.ok && (
          <p role="status" className="flex items-center gap-2 text-sm text-primary">
            <CheckCircle2 aria-hidden="true" className="size-4" />
            Ajustes guardados. El sitio ya muestra los nuevos datos.
          </p>
        )}
      </div>
      {fields.map((field) => {
        const error = state.errors?.[field.key]
        return (
          <div key={field.key} className="grid content-start gap-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Input
              key={`${field.key}:${values[field.key] ?? ''}`}
              id={field.key}
              name={field.key}
              defaultValue={values[field.key] ?? ''}
              placeholder={field.placeholder}
              aria-invalid={error ? true : undefined}
              aria-describedby={[error && `${field.key}-error`, field.help && `${field.key}-help`].filter(Boolean).join(' ') || undefined}
            />
            {field.help && (
              <p id={`${field.key}-help`} className="text-xs text-muted-foreground">
                {field.help}
              </p>
            )}
            <FieldError id={`${field.key}-error`} message={error} />
          </div>
        )
      })}
      <div className="sm:col-span-2">
        <SubmitButton size="lg">Guardar ajustes</SubmitButton>
      </div>
    </form>
  )
}

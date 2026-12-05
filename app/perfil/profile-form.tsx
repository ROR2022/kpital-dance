'use client'

import { CheckCircle2 } from 'lucide-react'
import { useActionState } from 'react'
import { FormMessage, SubmitButton } from '@/components/admin/form-controls'
import { FieldError } from '@/components/forms/field-error'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FormState } from '@/lib/admin/form-parse'
import { updateOwnProfile } from './actions'
import { AvatarField } from './avatar-field'

interface ProfileFormProps {
  fullName: string
  phone: string
  avatarUrl: string | null
}

export function ProfileForm({ fullName, phone, avatarUrl }: ProfileFormProps) {
  const [state, formAction] = useActionState(updateOwnProfile, {} as FormState)
  const values = state.values ?? { full_name: fullName, phone, avatar_url: avatarUrl ?? '' }

  return (
    <form action={formAction} noValidate className="grid gap-4">
      <FormMessage message={state.message} />
      {state.ok && (
        <p role="status" className="flex items-center gap-2 text-sm text-primary">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          Datos guardados.
        </p>
      )}

      <AvatarField name="avatar_url" defaultValue={values.avatar_url} displayName={values.full_name} />

      <div className="grid gap-2">
        <Label htmlFor="full_name">Nombre completo</Label>
        <Input
          key={`full_name:${state.savedAt ?? ''}`}
          id="full_name"
          name="full_name"
          defaultValue={values.full_name}
          aria-invalid={state.errors?.full_name ? true : undefined}
          aria-describedby={state.errors?.full_name ? 'full_name-error' : undefined}
        />
        <FieldError id="full_name-error" message={state.errors?.full_name} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="phone">Teléfono</Label>
        <Input
          key={`phone:${state.savedAt ?? ''}`}
          id="phone"
          name="phone"
          type="tel"
          defaultValue={values.phone}
        />
      </div>

      <div>
        <SubmitButton>Guardar datos</SubmitButton>
      </div>
    </form>
  )
}

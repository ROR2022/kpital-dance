'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { createUserAccount, type UserAccountState } from '@/app/admin/usuarios/actions'
import { CredentialsReveal } from '@/components/admin/credentials-reveal'
import { FormMessage, NativeSelect, SubmitButton } from '@/components/admin/form-controls'
import { TempPasswordField } from '@/components/admin/temp-password-field'
import { buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ROLE_OPTIONS } from '@/lib/admin/user-roles'
import { cn } from '@/lib/utils'

const ROLE_CONFIRM: Record<string, string> = {
  admin: '¿Crear una cuenta de ADMINISTRADOR? Tendrá acceso total al panel y a todos los datos.',
}

export function NewUserForm({ siteUrl }: { siteUrl: string }) {
  const [state, formAction] = useActionState<UserAccountState, FormData>(createUserAccount, {})

  if (state.ok && state.credentials) {
    return (
      <div className="grid gap-4">
        <CredentialsReveal credentials={state.credentials} siteUrl={siteUrl} greeting="¡Hola! Ya puedes entrar a K’PITAL Dance." />
        <Link href="/admin/usuarios" className={cn(buttonVariants({ variant: 'outline' }), 'w-fit')}>
          Volver a usuarios
        </Link>
      </div>
    )
  }

  return (
    <form
      action={formAction}
      noValidate
      className="grid gap-4"
      onSubmit={(event) => {
        const role = new FormData(event.currentTarget).get('role')
        const confirmMessage = role ? ROLE_CONFIRM[String(role)] : undefined
        if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault()
      }}
    >
      <FormMessage message={state.message} />

      <div className="grid gap-1.5">
        <Label htmlFor="user-full-name">Nombre completo</Label>
        <Input
          id="user-full-name"
          name="full_name"
          autoComplete="off"
          defaultValue={state.values?.full_name ?? ''}
          aria-invalid={state.errors?.full_name ? true : undefined}
          aria-describedby={state.errors?.full_name ? 'user-full-name-error' : undefined}
          className="max-w-sm"
        />
        {state.errors?.full_name && (
          <p id="user-full-name-error" className="text-xs text-destructive">
            {state.errors.full_name}
          </p>
        )}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="user-email">Correo</Label>
        <Input
          id="user-email"
          name="email"
          type="email"
          autoComplete="off"
          defaultValue={state.values?.email ?? ''}
          aria-invalid={state.errors?.email ? true : undefined}
          aria-describedby={state.errors?.email ? 'user-email-error' : undefined}
          className="max-w-sm"
        />
        {state.errors?.email && (
          <p id="user-email-error" className="text-xs text-destructive">
            {state.errors.email}
          </p>
        )}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="user-phone">Teléfono (opcional)</Label>
        <Input
          id="user-phone"
          name="phone"
          type="tel"
          autoComplete="off"
          defaultValue={state.values?.phone ?? ''}
          className="max-w-sm"
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="user-role">Rol</Label>
        <NativeSelect id="user-role" name="role" defaultValue={state.values?.role ?? 'client'} className="max-w-sm">
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
        {state.errors?.role && <p className="text-xs text-destructive">{state.errors.role}</p>}
        <p className="text-xs text-muted-foreground">
          Instructor crea también su ficha en «Instructores» (edita ahí especialidad/biografía). Cliente queda
          disponible para elegirlo al crear un evento.
        </p>
      </div>

      <TempPasswordField error={state.errors?.password} />

      <SubmitButton className="w-fit" pendingLabel="Creando…">
        Crear usuario
      </SubmitButton>
    </form>
  )
}

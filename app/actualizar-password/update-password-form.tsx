'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { BackHomeLink } from '@/components/auth/back-home-link'
import { FieldError } from '@/components/forms/field-error'
import { Monogram } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/ui/password-input'
import { ROLE_REDIRECT } from '@/lib/role-redirect'
import { createClient } from '@/lib/supabase/client'

const schema = z
  .object({
    password: z.string().min(8, 'Mínimo 8 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  })

type FormValues = z.infer<typeof schema>

export function UpdatePasswordForm() {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onTouched',
  })

  async function onSubmit(values: FormValues) {
    setFormError(null)
    const supabase = createClient()

    const { error } = await supabase.auth.updateUser({ password: values.password })
    if (error) {
      console.error('[actualizar-password] updateUser falló', error)
      setFormError('No se pudo actualizar la contraseña. Pide un nuevo enlace e inténtalo de nuevo.')
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()
    const { data: profile } = user
      ? await supabase.from('profiles').select('role').eq('id', user.id).single()
      : { data: null }

    router.push((profile && ROLE_REDIRECT[profile.role]) || '/login')
    router.refresh()
  }

  return (
    <main id="main" className="relative grid min-h-screen place-items-center bg-background px-4 py-16">
      <BackHomeLink />
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Monogram size="lg" preload />
          <div className="space-y-1">
            <h1 className="font-serif text-2xl">Nueva contraseña</h1>
            <p className="text-sm text-muted-foreground">Crea una contraseña nueva para tu cuenta.</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-5 rounded-lg border border-border bg-background p-6"
        >
          <div className="grid gap-2">
            <Label htmlFor="new-password">Nueva contraseña</Label>
            <PasswordInput
              id="new-password"
              autoComplete="new-password"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'new-password-error' : undefined}
              {...register('password')}
            />
            <FieldError id="new-password-error" message={errors.password?.message} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="confirm-password">Confirma la contraseña</Label>
            <PasswordInput
              id="confirm-password"
              autoComplete="new-password"
              aria-invalid={errors.confirmPassword ? true : undefined}
              aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
              {...register('confirmPassword')}
            />
            <FieldError id="confirm-password-error" message={errors.confirmPassword?.message} />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Guardando…' : 'Guardar contraseña'}
          </Button>
        </form>
      </div>
    </main>
  )
}

'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FieldError } from '@/components/forms/field-error'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/ui/password-input'
import { createClient } from '@/lib/supabase/client'

const registerSchema = z
  .object({
    full_name: z.string().trim().min(3, 'Escribe tu nombre completo.'),
    email: z.string().trim().toLowerCase().pipe(z.email({ error: 'Ingresa un correo válido.' })),
    phone: z.string().trim().optional(),
    password: z.string().min(8, 'Mínimo 8 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

function describeSignUpError(error: { status?: number; code?: string; message: string }) {
  if (error.code === 'user_already_exists' || error.message.toLowerCase().includes('already')) {
    return 'Ya existe una cuenta con este correo. Si es tuya, inicia sesión o recupera tu contraseña.'
  }
  if (error.status === 429) return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
  return 'No se pudo crear la cuenta. Inténtalo de nuevo.'
}

export function RegisterForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: '', email: '', phone: '', password: '', confirmPassword: '' },
    mode: 'onTouched',
  })

  async function onSubmit(values: RegisterFormValues) {
    setFormError(null)
    const supabase = createClient()

    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.full_name, phone: values.phone || null },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/cuenta-pendiente`,
      },
    })

    if (error) {
      console.error('[registro] signUp falló', error)
      setFormError(describeSignUpError(error))
      return
    }

    setDone(true)
  }

  if (done) {
    return (
      <div className="grid gap-3 rounded-lg border border-border bg-background p-6 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-8 text-primary" />
        <p className="text-sm">
          Revisa tu correo y confirma tu cuenta. Después, un administrador debe activarla antes de que puedas
          entrar.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-5 rounded-lg border border-border bg-background p-6"
    >
      <div className="grid gap-2">
        <Label htmlFor="register-full-name">Nombre completo</Label>
        <Input
          id="register-full-name"
          autoComplete="name"
          aria-invalid={errors.full_name ? true : undefined}
          aria-describedby={errors.full_name ? 'register-full-name-error' : undefined}
          {...register('full_name')}
        />
        <FieldError id="register-full-name-error" message={errors.full_name?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-email">Correo</Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'register-email-error' : undefined}
          {...register('email')}
        />
        <FieldError id="register-email-error" message={errors.email?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-phone">Teléfono (opcional)</Label>
        <Input id="register-phone" type="tel" autoComplete="tel" {...register('phone')} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-password">Contraseña</Label>
        <PasswordInput
          id="register-password"
          autoComplete="new-password"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'register-password-error' : undefined}
          {...register('password')}
        />
        <FieldError id="register-password-error" message={errors.password?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-confirm-password">Confirma la contraseña</Label>
        <PasswordInput
          id="register-confirm-password"
          autoComplete="new-password"
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={errors.confirmPassword ? 'register-confirm-password-error' : undefined}
          {...register('confirmPassword')}
        />
        <FieldError id="register-confirm-password-error" message={errors.confirmPassword?.message} />
      </div>

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  )
}

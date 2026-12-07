'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { BackHomeLink } from '@/components/auth/back-home-link'
import { FieldError } from '@/components/forms/field-error'
import { Monogram } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/ui/password-input'
import { createClient } from '@/lib/supabase/client'
import { ROLE_REDIRECT } from '@/lib/role-redirect'

const loginSchema = z.object({
  // trim/lowercase: al copiar el correo es fácil arrastrar un espacio o una mayúscula.
  email: z.string().trim().toLowerCase().pipe(z.email({ error: 'Ingresa un correo válido.' })),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
})

type LoginFormValues = z.infer<typeof loginSchema>

/** Traduce el error de Supabase Auth a un mensaje útil en vez de uno genérico. */
function describeAuthError(error: { status?: number; code?: string; message: string }) {
  if (error.code === 'invalid_credentials') return 'Correo o contraseña incorrectos.'
  if (error.code === 'email_not_confirmed') return 'Tu correo aún no está confirmado. Contacta al administrador.'
  if (error.status === 429 || error.code === 'over_request_rate_limit') {
    return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
  }
  if (!error.status || error.message.toLowerCase().includes('fetch')) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión a internet.'
  }
  return `No se pudo iniciar sesión (${error.code ?? error.status}). Inténtalo de nuevo.`
}

const roleToPath: Record<string, string> = ROLE_REDIRECT

export default function LoginPage() {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  })

  async function onSubmit(values: LoginFormValues) {
    setFormError(null)
    const supabase = createClient()

    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })

    if (error || !data.user) {
      console.error('[login] signInWithPassword falló', error)
      setFormError(error ? describeAuthError(error) : 'No se pudo iniciar sesión. Inténtalo de nuevo.')
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('id', data.user.id)
      .single()

    if (profileError || !profile) {
      console.error('[login] no se pudo leer el perfil', profileError)
      await supabase.auth.signOut() // no dejar una sesión a medias sin perfil
      setFormError('No se encontró un perfil asociado a esta cuenta.')
      return
    }

    if (profile.status !== 'activo') {
      router.push('/cuenta-pendiente')
      router.refresh()
      return
    }

    const destination = roleToPath[profile.role] ?? '/login'
    router.push(destination)
    router.refresh()
  }

  return (
    <main id="main" className="relative grid min-h-screen place-items-center bg-background px-4 py-16">
      <BackHomeLink />
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Monogram size="lg" preload />
          <div className="space-y-1">
            <h1 className="font-serif text-2xl">Iniciar sesión</h1>
            <p className="text-sm text-muted-foreground">
              Acceso para administración, instructores y clientes.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-5 rounded-lg border border-border bg-background p-6"
        >
          <div className="grid gap-2">
            <Label htmlFor="login-email">Correo</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              {...register('email')}
            />
            <FieldError id="login-email-error" message={errors.email?.message} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="login-password">Contraseña</Label>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              {...register('password')}
            />
            <FieldError id="login-password-error" message={errors.password?.message} />
            <Link href="/recuperar-password" className="text-xs text-muted-foreground underline underline-offset-4">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Ingresando…' : 'Ingresar'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          ¿Eres cliente o instructor y no tienes cuenta?{' '}
          <Link href="/registro" className="underline underline-offset-4">
            Crea tu cuenta
          </Link>
        </p>
      </div>
    </main>
  )
}

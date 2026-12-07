'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { BackHomeLink } from '@/components/auth/back-home-link'
import { FieldError } from '@/components/forms/field-error'
import { Monogram } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email({ error: 'Ingresa un correo válido.' })),
})

type FormValues = z.infer<typeof schema>

export function RecoverPasswordForm({ siteUrl, initialError }: { siteUrl: string; initialError?: string }) {
  const [sent, setSent] = useState(false)
  const [rateLimitMessage, setRateLimitMessage] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
    mode: 'onTouched',
  })

  async function onSubmit(values: FormValues) {
    setRateLimitMessage(null)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${siteUrl}/auth/confirm?next=/actualizar-password`,
    })

    // Solo distinguimos el límite de envío de correos: es un error de infraestructura,
    // no revela si la cuenta existe, y sin este aviso el usuario cree (erróneamente)
    // que el correo sí se envió cuando en realidad Supabase lo rechazó.
    if (error && (error.status === 429 || error.code === 'over_email_send_rate_limit')) {
      setRateLimitMessage('Ya se envió un enlace a este correo hace poco. Espera unos minutos antes de solicitar otro.')
      return
    }

    // Para cualquier otro caso, mensaje genérico siempre: no se revela quién tiene cuenta.
    setSent(true)
  }

  return (
    <main id="main" className="relative grid min-h-screen place-items-center bg-background px-4 py-16">
      <BackHomeLink />
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Monogram size="lg" preload />
          <div className="space-y-1">
            <h1 className="font-serif text-2xl">Recuperar contraseña</h1>
            <p className="text-sm text-muted-foreground">
              Escribe tu correo y te enviaremos un enlace para crear una contraseña nueva.
            </p>
          </div>
        </div>

        {sent ? (
          <div className="grid gap-4 rounded-lg border border-border bg-background p-6 text-center text-sm">
            <p>Si ese correo tiene una cuenta, te llegará un enlace para restablecer tu contraseña.</p>
            <Link href="/login" className="text-primary underline underline-offset-4">
              Volver a iniciar sesión
            </Link>
          </div>
        ) : rateLimitMessage ? (
          <div className="grid gap-4 rounded-lg border border-border bg-background p-6 text-center text-sm">
            <p role="alert">{rateLimitMessage}</p>
            <Link href="/login" className="text-primary underline underline-offset-4">
              Volver a iniciar sesión
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid gap-5 rounded-lg border border-border bg-background p-6"
          >
            <div className="grid gap-2">
              <Label htmlFor="recover-email">Correo</Label>
              <Input
                id="recover-email"
                type="email"
                autoComplete="email"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? 'recover-email-error' : undefined}
                {...register('email')}
              />
              <FieldError id="recover-email-error" message={errors.email?.message} />
            </div>

            {initialError && (
              <p role="alert" className="text-sm text-destructive">
                {initialError}
              </p>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Enviando…' : 'Enviar enlace'}
            </Button>

            <Link href="/login" className="text-center text-sm text-muted-foreground underline underline-offset-4">
              Volver a iniciar sesión
            </Link>
          </form>
        )}
      </div>
    </main>
  )
}

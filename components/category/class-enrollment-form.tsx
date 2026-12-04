'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FieldError } from '@/components/forms/field-error'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { phoneSchema } from '@/lib/validation'

const enrollmentSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre completo.').max(120, 'Máximo 120 caracteres.'),
  phone: phoneSchema,
  discipline: z.string().min(1, 'Selecciona una disciplina.'),
})

type EnrollmentValues = z.infer<typeof enrollmentSchema>

const emptyValues: EnrollmentValues = { name: '', phone: '', discipline: '' }

interface DisciplineOption {
  id: string
  name: string
}

interface ClassEnrollmentFormProps {
  disciplines: DisciplineOption[]
}

export function ClassEnrollmentForm({ disciplines }: ClassEnrollmentFormProps) {
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnrollmentValues>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: emptyValues,
    mode: 'onTouched',
  })

  async function onSubmit(values: EnrollmentValues) {
    setSubmitError(null)
    const supabase = createClient()
    const { error } = await supabase.from('class_enrollment_requests').insert({
      full_name: values.name,
      phone: values.phone,
      discipline_id: values.discipline,
    })

    if (error) {
      setSubmitError('No pudimos enviar tu inscripción. Inténtalo de nuevo en unos minutos.')
      return
    }

    setIsEnrolled(true)
    reset(emptyValues)
  }

  if (isEnrolled) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 py-4">
        <span className="gold-fill grid size-11 place-items-center rounded-full text-primary-foreground">
          <Check aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Recibimos tu inscripción. Te escribiremos por WhatsApp para confirmar tu lugar.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      {submitError && (
        <p role="alert" className="text-sm text-destructive">
          {submitError}
        </p>
      )}
      <div className="grid gap-2">
        <Label htmlFor="enroll-name">Nombre completo</Label>
        <Input
          id="enroll-name"
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'enroll-name-error' : undefined}
          {...register('name')}
        />
        <FieldError id="enroll-name-error" message={errors.name?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="enroll-phone">Teléfono (WhatsApp)</Label>
        <Input
          id="enroll-phone"
          type="tel"
          autoComplete="tel"
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? 'enroll-phone-error' : undefined}
          {...register('phone')}
        />
        <FieldError id="enroll-phone-error" message={errors.phone?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="enroll-discipline">Disciplina</Label>
        <select
          id="enroll-discipline"
          aria-invalid={errors.discipline ? true : undefined}
          aria-describedby={errors.discipline ? 'enroll-discipline-error' : undefined}
          className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          defaultValue=""
          {...register('discipline')}
        >
          <option value="" disabled className="bg-background">
            Elige una disciplina
          </option>
          {disciplines.map((discipline) => (
            <option key={discipline.id} value={discipline.id} className="bg-background">
              {discipline.name}
            </option>
          ))}
        </select>
        <FieldError id="enroll-discipline-error" message={errors.discipline?.message} />
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? 'Enviando…' : 'Confirmar inscripción'}
      </Button>
    </form>
  )
}

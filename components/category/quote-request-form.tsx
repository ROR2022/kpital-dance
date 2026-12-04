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
import { Textarea } from '@/components/ui/textarea'
import { type ServicePackage, UNDECIDED_PACKAGE_ID } from '@/lib/mock-data'
import { createClient } from '@/lib/supabase/client'
import { phoneSchema } from '@/lib/validation'

function buildQuoteSchema(isGroupQuote: boolean) {
  return z
    .object({
      name: z.string().trim().min(2, 'Escribe tu nombre completo.').max(120, 'Máximo 120 caracteres.'),
      phone: phoneSchema,
      email: z.union([z.literal(''), z.email({ error: 'Ingresa un correo válido.' })]),
      eventDate: z.string(),
      message: z.string().trim().max(500, 'Máximo 500 caracteres.'),
      schoolName: z.string().trim().max(200, 'Máximo 200 caracteres.'),
      studentCount: z.string().trim(),
      schoolLevel: z.string().trim(),
      groupName: z.string().trim().max(100, 'Máximo 100 caracteres.'),
    })
    .superRefine((values, context) => {
      if (!isGroupQuote) return

      if (values.schoolName.length < 2) {
        context.addIssue({
          code: 'custom',
          path: ['schoolName'],
          message: 'Indica la escuela o generación.',
        })
      }

      const studentCount = Number(values.studentCount)
      if (!Number.isInteger(studentCount) || studentCount < 1 || studentCount > 500) {
        context.addIssue({
          code: 'custom',
          path: ['studentCount'],
          message: 'Indica un número de alumnos entre 1 y 500.',
        })
      }

      if (values.schoolLevel.length < 1) {
        context.addIssue({
          code: 'custom',
          path: ['schoolLevel'],
          message: 'Selecciona el nivel escolar.',
        })
      }

      if (values.groupName.length < 1) {
        context.addIssue({
          code: 'custom',
          path: ['groupName'],
          message: 'Indica el grupo (por ejemplo, 3° A).',
        })
      }
    })
}

const quoteSchemas = {
  individual: buildQuoteSchema(false),
  group: buildQuoteSchema(true),
}

type QuoteFormValues = z.infer<ReturnType<typeof buildQuoteSchema>>

const emptyValues: QuoteFormValues = {
  name: '',
  phone: '',
  email: '',
  eventDate: '',
  message: '',
  schoolName: '',
  studentCount: '',
  schoolLevel: '',
  groupName: '',
}

const selectClassName =
  'h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

interface QuoteRequestFormProps {
  packages: ServicePackage[]
  selectedPackageId: string
  onPackageChange: (packageId: string) => void
  isGroupQuote: boolean
  category: string
}

export function QuoteRequestForm({
  packages,
  selectedPackageId,
  onPackageChange,
  isGroupQuote,
  category,
}: QuoteRequestFormProps) {
  const [isSent, setIsSent] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(isGroupQuote ? quoteSchemas.group : quoteSchemas.individual),
    defaultValues: emptyValues,
    mode: 'onTouched',
  })

  async function onSubmit(values: QuoteFormValues) {
    setSubmitError(null)
    const supabase = createClient()
    const { error } = await supabase.from('quote_requests').insert({
      category,
      full_name: values.name,
      phone: values.phone,
      email: values.email || null,
      tentative_date: values.eventDate || null,
      package_of_interest: selectedPackageId === UNDECIDED_PACKAGE_ID ? null : selectedPackageId,
      message: values.message || null,
      school_name: isGroupQuote ? values.schoolName : null,
      school_level: isGroupQuote ? values.schoolLevel : null,
      group_name: isGroupQuote ? values.groupName : null,
      student_count: isGroupQuote ? Number(values.studentCount) : null,
    })

    if (error) {
      setSubmitError('No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos.')
      return
    }

    setIsSent(true)
    reset(emptyValues)
  }

  if (isSent) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-6 rounded-lg border border-primary/60 bg-background p-8"
      >
        <span className="gold-fill grid size-12 place-items-center rounded-full text-primary-foreground">
          <Check aria-hidden="true" className="size-6" />
        </span>
        <div className="space-y-2">
          <h3 className="font-serif text-2xl">Recibimos tu solicitud</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Te contactaremos por WhatsApp en menos de 24 horas con tu cotización personalizada.
          </p>
        </div>
        <Button variant="outline" onClick={() => setIsSent(false)}>
          Enviar otra solicitud
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-6 rounded-lg border border-border bg-background p-6 sm:grid-cols-2 sm:p-8"
    >
      {submitError && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          {submitError}
        </p>
      )}

      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="quote-name">Nombre completo</Label>
        <Input
          id="quote-name"
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'quote-name-error' : undefined}
          {...register('name')}
        />
        <FieldError id="quote-name-error" message={errors.name?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="quote-phone">Teléfono (WhatsApp)</Label>
        <Input
          id="quote-phone"
          type="tel"
          autoComplete="tel"
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? 'quote-phone-error' : undefined}
          {...register('phone')}
        />
        <FieldError id="quote-phone-error" message={errors.phone?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="quote-email">Correo (opcional)</Label>
        <Input
          id="quote-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'quote-email-error' : undefined}
          {...register('email')}
        />
        <FieldError id="quote-email-error" message={errors.email?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="quote-date">Fecha del evento</Label>
        <Input id="quote-date" type="date" {...register('eventDate')} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="quote-package">Paquete de interés</Label>
        <select
          id="quote-package"
          value={selectedPackageId}
          onChange={(event) => onPackageChange(event.target.value)}
          className={selectClassName}
        >
          {packages.map((pkg) => (
            <option key={pkg.id} value={pkg.id} className="bg-background">
              {pkg.name} · {pkg.price}
            </option>
          ))}
          <option value={UNDECIDED_PACKAGE_ID} className="bg-background">
            Aún no lo sé
          </option>
        </select>
      </div>

      {isGroupQuote && (
        <>
          <div className="grid gap-2">
            <Label htmlFor="quote-school">Escuela o generación</Label>
            <Input
              id="quote-school"
              aria-invalid={errors.schoolName ? true : undefined}
              aria-describedby={errors.schoolName ? 'quote-school-error' : undefined}
              {...register('schoolName')}
            />
            <FieldError id="quote-school-error" message={errors.schoolName?.message} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="quote-students">Número de alumnos</Label>
            <Input
              id="quote-students"
              type="number"
              inputMode="numeric"
              min={1}
              max={500}
              aria-invalid={errors.studentCount ? true : undefined}
              aria-describedby={errors.studentCount ? 'quote-students-error' : undefined}
              {...register('studentCount')}
            />
            <FieldError id="quote-students-error" message={errors.studentCount?.message} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="quote-school-level">Nivel escolar</Label>
            <select
              id="quote-school-level"
              defaultValue=""
              aria-invalid={errors.schoolLevel ? true : undefined}
              aria-describedby={errors.schoolLevel ? 'quote-school-level-error' : undefined}
              className={selectClassName}
              {...register('schoolLevel')}
            >
              <option value="" disabled className="bg-background">
                Selecciona un nivel
              </option>
              <option value="preescolar" className="bg-background">
                Preescolar
              </option>
              <option value="primaria" className="bg-background">
                Primaria
              </option>
              <option value="secundaria" className="bg-background">
                Secundaria
              </option>
            </select>
            <FieldError id="quote-school-level-error" message={errors.schoolLevel?.message} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="quote-group-name">Grupo</Label>
            <Input
              id="quote-group-name"
              placeholder="Ej. 3° A"
              aria-invalid={errors.groupName ? true : undefined}
              aria-describedby={errors.groupName ? 'quote-group-name-error' : undefined}
              {...register('groupName')}
            />
            <FieldError id="quote-group-name-error" message={errors.groupName?.message} />
          </div>
        </>
      )}

      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="quote-message">Cuéntanos más (opcional)</Label>
        <Textarea
          id="quote-message"
          rows={4}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? 'quote-message-error' : undefined}
          {...register('message')}
        />
        <FieldError id="quote-message-error" message={errors.message?.message} />
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">Sin compromiso. Tus datos solo se usan para tu cotización.</p>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando…' : 'Solicitar cotización'}
        </Button>
      </div>
    </form>
  )
}

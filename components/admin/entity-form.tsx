'use client'

import { CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { useActionState } from 'react'
import { FieldError } from '@/components/forms/field-error'
import { buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { FieldConfig, FieldOption } from '@/lib/admin/entities'
import type { FormState } from '@/lib/admin/form-parse'
import { cn } from '@/lib/utils'
import { FormMessage, NativeSelect, SubmitButton } from './form-controls'
import { ImageField } from './image-field'

interface EntityFormProps {
  fields: FieldConfig[]
  action: (state: FormState, formData: FormData) => Promise<FormState>
  /** Valores iniciales ya convertidos a string (ver toFormValues). */
  initialValues: Record<string, string>
  relationOptions: Record<string, FieldOption[]>
  submitLabel: string
  cancelHref?: string
  /** Formularios compactos (ej. "agregar ensayo") dentro de un panel. */
  compact?: boolean
  /** Prefijo de ids cuando hay varios formularios en la misma página. */
  idPrefix?: string
  /** Una sola columna (formularios en columnas angostas). */
  singleColumn?: boolean
}

const inputTypes: Partial<Record<FieldConfig['type'], string>> = {
  number: 'number',
  date: 'date',
  datetime: 'datetime-local',
  time: 'time',
  url: 'url',
}

export function EntityForm({
  fields,
  action,
  initialValues,
  relationOptions,
  submitLabel,
  cancelHref,
  compact,
  idPrefix = '',
  singleColumn,
}: EntityFormProps) {
  const [state, formAction] = useActionState(action, {} as FormState)
  // Si la validación falla, React reinicia el formulario: reponemos lo que el usuario escribió.
  const values = state.values ?? initialValues

  return (
    <form
      key={state.savedAt ?? 0}
      action={formAction}
      noValidate
      className={cn('grid', !singleColumn && 'sm:grid-cols-2', compact ? 'gap-4' : 'gap-6')}
    >
      <div className="sm:col-span-2">
        <FormMessage message={state.message} />
        {state.ok && !state.savedAt && (
          <p role="status" className="flex items-center gap-2 text-sm text-primary">
            <CheckCircle2 aria-hidden="true" className="size-4" />
            Cambios guardados.
          </p>
        )}
      </div>

      {fields.map((field) => (
        <FormField
          key={`${field.name}:${values[field.name] ?? ''}`}
          field={field}
          value={values[field.name] ?? ''}
          error={state.errors?.[field.name]}
          options={field.type === 'relation' ? relationOptions[field.name] : field.options}
          idPrefix={idPrefix}
        />
      ))}

      <div className="flex gap-3 sm:col-span-2">
        <SubmitButton size={compact ? 'default' : 'lg'}>{submitLabel}</SubmitButton>
        {cancelHref && (
          <Link href={cancelHref} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
            Cancelar
          </Link>
        )}
      </div>
    </form>
  )
}

interface FormFieldProps {
  field: FieldConfig
  value: string
  error?: string
  options?: FieldOption[]
  idPrefix?: string
}

/** Un campo completo (label + control + ayuda + error) a partir de su FieldConfig. */
export function FormField({ field, value, error, options = [], idPrefix = '' }: FormFieldProps) {
  const id = `${idPrefix}${field.name}`
  const errorId = `${id}-error`
  const helpId = `${id}-help`
  const describedBy = [error && errorId, field.help && helpId].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    name: field.name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    'aria-required': field.required || undefined,
  }

  if (field.type === 'boolean') {
    return (
      <div className="flex items-center gap-3 sm:col-span-2">
        <input type="checkbox" {...common} defaultChecked={value === 'on'} className="size-4 accent-primary" />
        <Label htmlFor={id}>{field.label}</Label>
      </div>
    )
  }

  let control: React.ReactNode
  if (field.type === 'textarea' || field.type === 'list') {
    control = (
      <Textarea
        {...common}
        defaultValue={value}
        rows={field.rows ?? (field.type === 'list' ? 6 : 4)}
        placeholder={field.placeholder}
      />
    )
  } else if (field.type === 'select' || field.type === 'relation') {
    control = (
      <NativeSelect {...common} defaultValue={value}>
        <option value="">{field.required ? 'Selecciona…' : '— Sin asignar —'}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    )
  } else if (field.type === 'image' || field.type === 'video') {
    control = (
      <ImageField
        key={value}
        id={id}
        accept={field.type}
        name={field.name}
        defaultValue={value}
        invalid={Boolean(error)}
        describedBy={describedBy}
      />
    )
  } else {
    control = (
      <Input
        {...common}
        type={inputTypes[field.type] ?? 'text'}
        step={field.type === 'number' ? 'any' : undefined}
        defaultValue={value}
        placeholder={field.placeholder}
      />
    )
  }

  return (
    <div className={cn('grid content-start gap-2', field.fullWidth && 'sm:col-span-2')}>
      <Label htmlFor={id}>
        {field.label}
        {field.required && (
          <span aria-hidden="true" className="text-primary">
            *
          </span>
        )}
      </Label>
      {control}
      {field.help && (
        <p id={helpId} className="text-xs text-muted-foreground">
          {field.help}
        </p>
      )}
      <FieldError id={errorId} message={error} />
    </div>
  )
}

'use client'

import { useFormStatus } from 'react-dom'
import type { FieldOption } from '@/lib/admin/entities'
import { NativeSelect } from './form-controls'

interface StatusSelectProps {
  action: (formData: FormData) => Promise<void>
  value: string
  options: FieldOption[]
  label: string
  name?: string
}

/** <select> que guarda al cambiar (sin botón), con respaldo para quien navega sin JS. */
export function StatusSelect({ action, value, options, label, name = 'status' }: StatusSelectProps) {
  return (
    // key={value}: al guardar, React reinicia el formulario a su valor inicial; remontarlo con el
    // valor nuevo evita que el <select> "regrese" al estado anterior.
    <form key={value} action={action} className="flex items-center gap-2">
      <Select name={name} value={value} options={options} label={label} />
      <noscript>
        <button type="submit" className="text-xs underline">
          Guardar
        </button>
      </noscript>
    </form>
  )
}

function Select({ name, value, options, label }: Omit<StatusSelectProps, 'action'>) {
  const { pending } = useFormStatus()
  return (
    <NativeSelect
      name={name}
      defaultValue={value}
      aria-label={label}
      disabled={pending}
      className="h-7 w-auto text-xs"
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </NativeSelect>
  )
}

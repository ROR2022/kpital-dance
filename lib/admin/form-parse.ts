import { fromDateTimeLocal } from '@/lib/format'
import type { FieldConfig } from './entities'

export interface FormState {
  /** Errores por nombre de campo. */
  errors?: Record<string, string>
  /** Error general (ej. falla de la base). */
  message?: string
  /** Lo que el usuario envió, para no perderlo cuando la validación falla. */
  values?: Record<string, string>
  ok?: boolean
  /** Marca de tiempo del último guardado exitoso: el formulario se reinicia al cambiar. */
  savedAt?: number
}

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // quita acentos tras normalizar (é → e)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** Convierte el FormData de un formulario de entidad en un objeto listo para insert/update. */
export function parseEntityForm(fields: FieldConfig[], formData: FormData) {
  const values: Record<string, unknown> = {}
  const errors: Record<string, string> = {}
  const raw: Record<string, string> = {}

  for (const field of fields) {
    const input = formData.get(field.name)
    const str = typeof input === 'string' ? input.trim() : ''
    raw[field.name] = field.type === 'boolean' ? (input === 'on' ? 'on' : '') : str

    if (field.type === 'boolean') {
      values[field.name] = input === 'on'
      continue
    }

    if (!str) {
      if (field.type === 'slug' && field.source) {
        const generated = slugify(String(formData.get(field.source) ?? ''))
        if (generated) {
          values[field.name] = generated
          continue
        }
      }
      if (field.required) errors[field.name] = `${field.label} es obligatorio.`
      values[field.name] = field.type === 'list' ? [] : null
      continue
    }

    switch (field.type) {
      case 'number': {
        const number = Number(str.replace(/,/g, ''))
        if (Number.isNaN(number)) errors[field.name] = 'Ingresa un número válido.'
        else values[field.name] = number
        break
      }
      case 'select':
        if (field.options && !field.options.some((option) => option.value === str)) {
          errors[field.name] = 'Selecciona una opción válida.'
        } else {
          values[field.name] = str
        }
        break
      case 'url':
      case 'image':
      case 'video':
        if (!isHttpUrl(str)) errors[field.name] = 'Ingresa una URL válida (https://…).'
        else values[field.name] = str
        break
      case 'datetime':
        values[field.name] = fromDateTimeLocal(str)
        break
      case 'list':
        values[field.name] = str
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
        break
      case 'slug': {
        const slug = slugify(str)
        if (!slug) errors[field.name] = 'Usa letras y números.'
        else values[field.name] = slug
        break
      }
      default:
        values[field.name] = str
    }
  }

  return { values, errors, raw, isValid: Object.keys(errors).length === 0 }
}

/** Traduce los errores de Postgres más comunes a mensajes para el admin. */
export function describeDbError(error: { code?: string; message: string }) {
  switch (error.code) {
    case '23503':
      return 'No se puede completar: este registro está en uso por otros datos (ej. horarios, ensayos o eventos). Desactívalo en lugar de eliminarlo.'
    case '23505':
      return 'Ya existe un registro con ese valor.'
    case '23514':
      return 'Algún valor no es válido para este campo.'
    case '42501':
      return 'No tienes permiso para esta acción.'
    default:
      return `Error de la base de datos: ${error.message}`
  }
}

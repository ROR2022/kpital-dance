import 'server-only'
import { randomInt } from 'node:crypto'

/** Contraseña temporal legible para dictar/enviar por WhatsApp (sin 0/O/1/l ambiguos). */
export function generateTempPassword() {
  const alphabet = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const chunk = () => Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('')
  return `${chunk()}-${chunk()}-${chunk()}`
}

/** null si la contraseña dictada por el admin es válida o si viene vacía (se autogenera). */
export function validateTempPassword(raw: string): string | null {
  if (!raw) return null
  return raw.length >= 8 ? null : 'La contraseña debe tener al menos 8 caracteres.'
}

import 'server-only'
import { randomInt } from 'node:crypto'

/** Contraseña temporal legible para dictar/enviar por WhatsApp (sin 0/O/1/l ambiguos). */
export function generateTempPassword() {
  const alphabet = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const chunk = () => Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('')
  return `${chunk()}-${chunk()}-${chunk()}`
}

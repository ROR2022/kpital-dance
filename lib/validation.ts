import { z } from 'zod'

export const phoneSchema = z
  .string()
  .trim()
  .max(30, 'Máximo 30 caracteres.')
  .refine((value) => value.replace(/\D/g, '').length >= 10, 'Ingresa un teléfono de al menos 10 dígitos.')

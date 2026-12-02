import { z } from 'zod'

export const phoneSchema = z
  .string()
  .trim()
  .refine((value) => value.replace(/\D/g, '').length >= 10, 'Ingresa un teléfono de al menos 10 dígitos.')

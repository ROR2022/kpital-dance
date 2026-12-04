// Zona horaria del negocio. El servidor (Vercel) corre en UTC, así que todo lo que se muestre
// o se capture como fecha+hora debe pasar por aquí para no desfasarse 6 horas.
// CDMX no tiene horario de verano desde 2022: el offset es fijo en -06:00.
export const BUSINESS_TIME_ZONE = 'America/Mexico_City'
const BUSINESS_UTC_OFFSET = '-06:00'

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
})

export function formatCurrency(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === '') return '—'
  return currencyFormatter.format(Number(value))
}

/** Precio público de un paquete, ej. "$18,500 MXN" o "$3,500 MXN por grupo". */
export function formatPackagePrice(price: number | string | null, note?: string | null) {
  if (price === null || price === undefined) return 'A cotizar'
  return [`${formatCurrency(price)} MXN`, note].filter(Boolean).join(' ')
}

const dateTimeFormatter = new Intl.DateTimeFormat('es-MX', {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

const longDateTimeFormatter = new Intl.DateTimeFormat('es-MX', {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  timeZone: 'UTC', // las columnas `date` llegan como 'YYYY-MM-DD' (medianoche UTC)
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatDateTime(value: string | null | undefined) {
  return value ? dateTimeFormatter.format(new Date(value)) : '—'
}

export function formatLongDateTime(value: string | null | undefined) {
  return value ? longDateTimeFormatter.format(new Date(value)) : '—'
}

export function formatDate(value: string | null | undefined) {
  return value ? dateFormatter.format(new Date(`${value.slice(0, 10)}T00:00:00Z`)) : '—'
}

/** timestamptz → valor para <input type="datetime-local"> en hora de CDMX. */
export function toDateTimeLocal(value: string | null | undefined) {
  if (!value) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(value))
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
}

/** Valor de <input type="datetime-local"> (hora de CDMX) → ISO con offset para timestamptz. */
export function fromDateTimeLocal(value: string) {
  return `${value.length === 16 ? `${value}:00` : value}${BUSINESS_UTC_OFFSET}`
}

export const WEEKDAY_LABELS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export const CATEGORY_LABELS: Record<string, string> = {
  xv_anos: 'XV años',
  bodas: 'Bodas',
  graduaciones: 'Graduaciones',
  clases: 'Clases de baile',
  social: 'Eventos sociales',
}

export const EVENT_CATEGORY_LABELS: Record<string, string> = {
  social: 'Social',
  workshop: 'Workshop',
  masterclass: 'Masterclass',
  showcase: 'Gala',
}

export const SCHOOL_LEVEL_LABELS: Record<string, string> = {
  preescolar: 'Preescolar',
  primaria: 'Primaria',
  secundaria: 'Secundaria',
}

export function whatsappLink(phone: string, message?: string) {
  let digits = phone.replace(/\D/g, '')
  if (digits.length === 10) digits = `52${digits}` // número nacional MX
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${text}`
}

const weekdayTimeFormatter = new Intl.DateTimeFormat('es-MX', {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

/** "Sábado 19 dic · 4:00 p.m." — para el próximo ensayo en el portal. */
export function formatWeekdayTime(value: string | null | undefined) {
  if (!value) return '—'
  const parts = weekdayTimeFormatter.formatToParts(new Date(value))
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  const weekday = get('weekday')
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${get('day')} ${get('month')} · ${get('hour')}:${get('minute')} ${get('dayPeriod')}`
}

const longDateFormatter = new Intl.DateTimeFormat('es-MX', {
  timeZone: 'UTC', // columnas `date`
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** "20 de marzo de 2027" para columnas `date`. */
export function formatLongDate(value: string | null | undefined) {
  return value ? longDateFormatter.format(new Date(`${value.slice(0, 10)}T00:00:00Z`)) : '—'
}

/** Días naturales que faltan (en hora de CDMX) para una fecha `date`; negativo si ya pasó. */
export function daysUntil(value: string | null | undefined) {
  if (!value) return null
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TIME_ZONE }).format(new Date())
  const ms = Date.parse(`${value.slice(0, 10)}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)
  return Math.round(ms / 86_400_000)
}

/** "19:00 – 20:30" para columnas `time` de horarios de clase. */
export function formatTimeRange(start: string, end: string) {
  return `${start.slice(0, 5)} – ${end.slice(0, 5)}`
}

/** Fecha (YYYY-MM-DD) y día de la semana (0 = domingo) de hoy en hora del negocio. */
export function businessToday(now = new Date()) {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TIME_ZONE }).format(now)
  return { date, weekday: new Date(`${date}T00:00:00Z`).getUTCDay() }
}

/** Fecha (YYYY-MM-DD, hora del negocio) de un timestamp, para agrupar por día. */
export function businessDate(value: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TIME_ZONE }).format(new Date(value))
}

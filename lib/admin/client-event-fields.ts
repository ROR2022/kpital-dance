import type { FieldConfig } from './entities'

/* Campos de los formularios del flujo cliente → evento (app/admin/clientes/**). */

export const CLIENT_EVENT_CATEGORY_OPTIONS = [
  { value: 'xv_anos', label: 'XV años' },
  { value: 'bodas', label: 'Bodas' },
  { value: 'graduaciones', label: 'Graduaciones' },
]

export const CLIENT_EVENT_STATUS_OPTIONS = [
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'completado', label: 'Completado' },
  { value: 'cancelado', label: 'Cancelado' },
]

export const REHEARSAL_STATUS_OPTIONS = [
  { value: 'programado', label: 'Programado' },
  { value: 'completado', label: 'Completado' },
  { value: 'cancelado', label: 'Cancelado' },
]

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'otro', label: 'Otro' },
]

/** Datos del evento. `package_id` recibe sus opciones desde la página (nombre + categoría). */
export const clientEventFields: FieldConfig[] = [
  {
    name: 'title',
    label: 'Nombre del evento',
    type: 'text',
    required: true,
    placeholder: 'XV años de Valentina',
    fullWidth: true,
  },
  { name: 'category', label: 'Categoría', type: 'select', required: true, options: CLIENT_EVENT_CATEGORY_OPTIONS },
  { name: 'package_id', label: 'Paquete', type: 'relation' },
  { name: 'event_date', label: 'Fecha del evento', type: 'date' },
  {
    name: 'total_rehearsals_planned',
    label: 'Ensayos contratados',
    type: 'number',
    required: true,
    defaultValue: 0,
    help: 'Se usa para la barra de progreso del portal.',
  },
  { name: 'hero_photo_url', label: 'Foto de portada', type: 'image', fullWidth: true },
]

export const clientEventEditFields: FieldConfig[] = [
  ...clientEventFields.slice(0, 5),
  { name: 'status', label: 'Estado', type: 'select', required: true, options: CLIENT_EVENT_STATUS_OPTIONS },
  clientEventFields[5],
]

export const rehearsalFields: FieldConfig[] = [
  { name: 'scheduled_at', label: 'Fecha y hora', type: 'datetime', required: true },
  { name: 'instructor_id', label: 'Instructor', type: 'relation', relation: { table: 'instructors', labelColumn: 'full_name' } },
  { name: 'venue_id', label: 'Sede', type: 'relation', relation: { table: 'venues', labelColumn: 'name' } },
  { name: 'notes', label: 'Notas', type: 'text', placeholder: 'Ej. traer zapatos de vals' },
]

export const paymentFields: FieldConfig[] = [
  { name: 'amount', label: 'Monto (MXN)', type: 'number', required: true, placeholder: '5000' },
  { name: 'paid_at', label: 'Fecha de pago', type: 'date', required: true },
  { name: 'method', label: 'Forma de pago', type: 'select', options: PAYMENT_METHOD_OPTIONS },
]

export const musicFields: FieldConfig[] = [
  { name: 'title', label: 'Canción', type: 'text', required: true, placeholder: 'Artista – Título' },
  { name: 'reference_url', label: 'Liga (YouTube, Spotify…)', type: 'url', placeholder: 'https://…' },
  { name: 'notes', label: 'Notas', type: 'text', placeholder: 'Ej. vals, minuto 0:45 a 3:10', fullWidth: true },
]

export const videoFields: FieldConfig[] = [
  { name: 'title', label: 'Título', type: 'text', placeholder: 'Ensayo general' },
  { name: 'rehearsal_id', label: 'Ensayo', type: 'relation' },
  { name: 'cloudinary_url', label: 'Video', type: 'video', required: true, fullWidth: true },
]

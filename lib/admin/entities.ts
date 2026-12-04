import {
  CATEGORY_LABELS,
  EVENT_CATEGORY_LABELS,
  WEEKDAY_LABELS,
  formatDateTime,
  formatPackagePrice,
} from '@/lib/format'

/*
 * Registro de entidades de catálogo/contenido del panel admin. Cada entrada describe la tabla,
 * sus campos de formulario y las columnas del listado; las páginas genéricas
 * app/admin/[entity]/** y las acciones de app/admin/actions.ts se construyen a partir de esto.
 *
 * `fields` viaja como prop al formulario (componente cliente), así que debe ser serializable:
 * nada de funciones ahí. Las funciones de `columns` solo se ejecutan en el servidor.
 */

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'select'
  | 'relation'
  | 'date'
  | 'datetime'
  | 'time'
  | 'url'
  | 'image'
  | 'video'
  | 'list'
  | 'slug'

export interface FieldOption {
  value: string
  label: string
}

export interface FieldConfig {
  name: string
  label: string
  type: FieldType
  required?: boolean
  options?: FieldOption[]
  /** Para `relation`: tabla y columna a mostrar en el <select>. */
  relation?: { table: string; labelColumn: string }
  /** Para `slug`: campo del que se genera si se deja vacío. */
  source?: string
  help?: string
  placeholder?: string
  defaultValue?: string | number | boolean
  rows?: number
  fullWidth?: boolean
}

export type Row = Record<string, unknown>

export interface ColumnConfig {
  label: string
  value: (row: Row) => string
  /** Pinta el valor como etiqueta de estado (activo/publicado). */
  badge?: (row: Row) => 'on' | 'off'
}

export interface EntityConfig {
  slug: string
  table: string
  singular: string
  plural: string
  description: string
  /** Género gramatical para los textos ("Nueva sede" / "Nuevo evento"). */
  gender: 'f' | 'm'
  select: string
  orderBy: { column: string; ascending?: boolean }[]
  fields: FieldConfig[]
  columns: ColumnConfig[]
}

const toOptions = (labels: Record<string, string> | string[]): FieldOption[] =>
  Array.isArray(labels)
    ? labels.map((label, index) => ({ value: String(index), label }))
    : Object.entries(labels).map(([value, label]) => ({ value, label }))

const text = (row: Row, key: string) => (row[key] == null ? '—' : String(row[key]))
const related = (row: Row, rel: string, key: string) => {
  const value = row[rel] as Row | null
  return value?.[key] ? String(value[key]) : '—'
}
const flag = (key: string) => (row: Row) => (row[key] ? 'on' : 'off') as 'on' | 'off'

const activeField: FieldConfig = {
  name: 'is_active',
  label: 'Activo (visible en el sitio)',
  type: 'boolean',
  defaultValue: true,
}
const activeColumn: ColumnConfig = {
  label: 'Estado',
  value: (row) => (row.is_active ? 'Activo' : 'Inactivo'),
  badge: flag('is_active'),
}
const publishedColumn: ColumnConfig = {
  label: 'Estado',
  value: (row) => (row.is_published ? 'Publicado' : 'Borrador'),
  badge: flag('is_published'),
}

export const entities: EntityConfig[] = [
  {
    slug: 'eventos',
    table: 'events',
    singular: 'evento',
    plural: 'Eventos',
    gender: 'm',
    description: 'Eventos sociales, workshops y galas que aparecen en /eventos-sociales.',
    select: '*, venues(name)',
    orderBy: [{ column: 'starts_at', ascending: false }],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true, fullWidth: true },
      { name: 'category', label: 'Tipo', type: 'select', options: toOptions(EVENT_CATEGORY_LABELS) },
      { name: 'starts_at', label: 'Fecha y hora', type: 'datetime', required: true },
      { name: 'venue_id', label: 'Sede', type: 'relation', relation: { table: 'venues', labelColumn: 'name' } },
      { name: 'ticket_url', label: 'Liga de boletos', type: 'url', placeholder: 'https://…' },
      { name: 'description', label: 'Descripción', type: 'textarea', fullWidth: true },
      { name: 'flyer_url', label: 'Flyer', type: 'image', fullWidth: true },
      { name: 'is_published', label: 'Publicado en el sitio', type: 'boolean', defaultValue: false },
    ],
    columns: [
      { label: 'Título', value: (row) => text(row, 'title') },
      { label: 'Tipo', value: (row) => EVENT_CATEGORY_LABELS[String(row.category)] ?? '—' },
      { label: 'Fecha', value: (row) => formatDateTime(row.starts_at as string) },
      { label: 'Sede', value: (row) => related(row, 'venues', 'name') },
      publishedColumn,
    ],
  },
  {
    slug: 'testimonios',
    table: 'testimonials',
    singular: 'testimonio',
    plural: 'Testimonios',
    gender: 'm',
    description: 'Opiniones de clientes que se muestran en la página de inicio.',
    select: '*',
    orderBy: [{ column: 'created_at', ascending: false }],
    fields: [
      { name: 'author_name', label: 'Nombre', type: 'text', required: true },
      { name: 'event_category', label: 'Contexto', type: 'text', placeholder: 'XV años · 2025' },
      { name: 'quote', label: 'Testimonio', type: 'textarea', required: true, fullWidth: true },
      { name: 'photo_url', label: 'Foto', type: 'image', fullWidth: true },
      { name: 'is_published', label: 'Publicado en el sitio', type: 'boolean', defaultValue: true },
    ],
    columns: [
      { label: 'Nombre', value: (row) => text(row, 'author_name') },
      { label: 'Contexto', value: (row) => text(row, 'event_category') },
      {
        label: 'Testimonio',
        value: (row) => {
          const quote = String(row.quote ?? '')
          return quote.length > 70 ? `${quote.slice(0, 70)}…` : quote
        },
      },
      publishedColumn,
    ],
  },
  {
    slug: 'publicaciones',
    table: 'publications',
    singular: 'publicación',
    plural: 'Publicaciones',
    gender: 'f',
    description: 'Artículos y noticias del blog.',
    select: '*',
    orderBy: [{ column: 'created_at', ascending: false }],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true, fullWidth: true },
      {
        name: 'slug',
        label: 'URL (slug)',
        type: 'slug',
        source: 'title',
        help: 'Si lo dejas vacío se genera a partir del título.',
      },
      { name: 'body', label: 'Contenido', type: 'textarea', rows: 12, fullWidth: true },
      { name: 'cover_url', label: 'Portada', type: 'image', fullWidth: true },
      { name: 'is_published', label: 'Publicado en el sitio', type: 'boolean', defaultValue: false },
    ],
    columns: [
      { label: 'Título', value: (row) => text(row, 'title') },
      { label: 'Slug', value: (row) => `/${text(row, 'slug')}` },
      publishedColumn,
    ],
  },
  {
    slug: 'paquetes',
    table: 'packages',
    singular: 'paquete',
    plural: 'Paquetes',
    gender: 'm',
    description: 'Catálogo Básico / Plata / VIP por categoría: precio e "incluye" de cada uno.',
    select: '*',
    orderBy: [{ column: 'category' }, { column: 'sort_order' }],
    fields: [
      {
        name: 'category',
        label: 'Categoría',
        type: 'select',
        required: true,
        options: toOptions({ xv_anos: 'XV años', bodas: 'Bodas', graduaciones: 'Graduaciones' }),
      },
      {
        name: 'name',
        label: 'Paquete',
        type: 'select',
        required: true,
        options: toOptions({ Básico: 'Básico', Plata: 'Plata', VIP: 'VIP' }),
      },
      { name: 'price', label: 'Precio (MXN)', type: 'number', placeholder: '18500' },
      { name: 'price_note', label: 'Nota de precio', type: 'text', placeholder: 'por grupo' },
      { name: 'description', label: 'Descripción corta', type: 'text', fullWidth: true },
      {
        name: 'includes',
        label: 'Incluye',
        type: 'list',
        fullWidth: true,
        help: 'Un elemento por línea.',
      },
      { name: 'sort_order', label: 'Orden', type: 'number', defaultValue: 0 },
      { name: 'highlighted', label: 'Destacar como "Más solicitado"', type: 'boolean', defaultValue: false },
      activeField,
    ],
    columns: [
      { label: 'Categoría', value: (row) => CATEGORY_LABELS[String(row.category)] ?? '—' },
      { label: 'Paquete', value: (row) => `${text(row, 'name')}${row.highlighted ? ' ★' : ''}` },
      {
        label: 'Precio',
        value: (row) => formatPackagePrice(row.price as number | null, row.price_note as string | null),
      },
      activeColumn,
    ],
  },
  {
    slug: 'disciplinas',
    table: 'disciplines',
    singular: 'disciplina',
    plural: 'Disciplinas',
    gender: 'f',
    description: 'Estilos de baile que se ofrecen en /clases-de-baile.',
    select: '*',
    orderBy: [{ column: 'name' }],
    fields: [
      { name: 'name', label: 'Nombre', type: 'text', required: true },
      { name: 'category', label: 'Categoría', type: 'select', options: toOptions(CATEGORY_LABELS) },
      { name: 'description', label: 'Descripción', type: 'textarea', fullWidth: true },
      activeField,
    ],
    columns: [
      { label: 'Nombre', value: (row) => text(row, 'name') },
      { label: 'Categoría', value: (row) => CATEGORY_LABELS[String(row.category)] ?? '—' },
      activeColumn,
    ],
  },
  {
    slug: 'horarios',
    table: 'class_schedules',
    singular: 'horario',
    plural: 'Horarios',
    gender: 'm',
    description: 'Horario semanal de clases grupales.',
    select: '*, disciplines(name), venues(name), instructors(full_name)',
    orderBy: [{ column: 'weekday' }, { column: 'start_time' }],
    fields: [
      {
        name: 'discipline_id',
        label: 'Disciplina',
        type: 'relation',
        required: true,
        relation: { table: 'disciplines', labelColumn: 'name' },
      },
      { name: 'weekday', label: 'Día', type: 'select', required: true, options: toOptions(WEEKDAY_LABELS) },
      { name: 'start_time', label: 'Inicio', type: 'time', required: true },
      { name: 'end_time', label: 'Fin', type: 'time', required: true },
      { name: 'venue_id', label: 'Sede', type: 'relation', relation: { table: 'venues', labelColumn: 'name' } },
      {
        name: 'instructor_id',
        label: 'Instructor',
        type: 'relation',
        relation: { table: 'instructors', labelColumn: 'full_name' },
      },
      activeField,
    ],
    columns: [
      { label: 'Día', value: (row) => WEEKDAY_LABELS[Number(row.weekday)] ?? '—' },
      {
        label: 'Hora',
        value: (row) => `${String(row.start_time).slice(0, 5)} – ${String(row.end_time).slice(0, 5)}`,
      },
      { label: 'Disciplina', value: (row) => related(row, 'disciplines', 'name') },
      { label: 'Sede', value: (row) => related(row, 'venues', 'name') },
      { label: 'Instructor', value: (row) => related(row, 'instructors', 'full_name') },
      activeColumn,
    ],
  },
  {
    slug: 'instructores',
    table: 'instructors',
    singular: 'instructor',
    plural: 'Instructores',
    gender: 'm',
    description: 'Equipo de instructores; se asignan a horarios y ensayos.',
    select: '*',
    orderBy: [{ column: 'full_name' }],
    fields: [
      { name: 'full_name', label: 'Nombre completo', type: 'text', required: true },
      { name: 'specialty', label: 'Especialidad', type: 'text', placeholder: 'Salsa, bachata' },
      { name: 'bio', label: 'Biografía', type: 'textarea', fullWidth: true },
      { name: 'photo_url', label: 'Foto', type: 'image', fullWidth: true },
      activeField,
    ],
    columns: [
      { label: 'Nombre', value: (row) => text(row, 'full_name') },
      { label: 'Especialidad', value: (row) => text(row, 'specialty') },
      { label: 'Acceso', value: (row) => (row.profile_id ? 'Con cuenta' : '—') },
      activeColumn,
    ],
  },
  {
    slug: 'sedes',
    table: 'venues',
    singular: 'sede',
    plural: 'Sedes',
    gender: 'f',
    description: 'Lugares donde se imparten clases, ensayos y eventos.',
    select: '*',
    orderBy: [{ column: 'name' }],
    fields: [
      { name: 'name', label: 'Nombre', type: 'text', required: true },
      { name: 'address', label: 'Dirección', type: 'text', fullWidth: true },
      activeField,
    ],
    columns: [
      { label: 'Nombre', value: (row) => text(row, 'name') },
      { label: 'Dirección', value: (row) => text(row, 'address') },
      activeColumn,
    ],
  },
]

export function getEntity(slug: string) {
  return entities.find((entity) => entity.slug === slug)
}

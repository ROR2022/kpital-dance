import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Seed idempotente: limpia solo las tablas de contenido público (no toca profiles/client_events)
// y vuelve a insertar el set base para desarrollo/demo. Seguro de re-ejecutar.
async function main() {
  console.log('Limpiando tablas de contenido...')
  await supabase.from('class_schedules').delete().not('id', 'is', null)
  await supabase.from('events').delete().not('id', 'is', null)
  await supabase.from('testimonials').delete().not('id', 'is', null)
  await supabase.from('disciplines').delete().not('id', 'is', null)
  await supabase.from('venues').delete().not('id', 'is', null)

  console.log('Insertando venues...')
  const { data: venues, error: venuesError } = await supabase
    .from('venues')
    .insert([
      { name: 'Sede Centro', address: 'Av. Insurgentes Sur 1234, Ciudad de México' },
      { name: 'Sede Norte', address: 'Av. Vallarta 500, Guadalajara' },
    ])
    .select('id, name')
  if (venuesError) throw venuesError
  const venueByName = new Map(venues.map((v) => [v.name, v.id]))

  console.log('Insertando disciplinas...')
  const { data: disciplines, error: disciplinesError } = await supabase
    .from('disciplines')
    .insert([
      {
        name: 'Salsa',
        description: 'Ritmo, giros y conexión con tu pareja. La mejor opción para empezar.',
        category: 'clases',
      },
      {
        name: 'Bachata',
        description: 'Movimiento de cadera y conexión cercana, ideal para cualquier fiesta.',
        category: 'clases',
      },
      {
        name: 'Ritmos latinos',
        description: 'Cumbia, merengue y reguetón combinados para bailar con energía.',
        category: 'clases',
      },
      {
        name: 'Vals',
        description: 'Técnica clásica de salón para bodas, XV años y ocasiones especiales.',
        category: 'clases',
      },
    ])
    .select('id, name')
  if (disciplinesError) throw disciplinesError
  const disciplineByName = new Map(disciplines.map((d) => [d.name, d.id]))

  console.log('Insertando horarios de clases...')
  const { error: schedulesError } = await supabase.from('class_schedules').insert([
    { discipline_id: disciplineByName.get('Salsa'), venue_id: venueByName.get('Sede Centro'), weekday: 1, start_time: '19:00', end_time: '20:00' },
    { discipline_id: disciplineByName.get('Bachata'), venue_id: venueByName.get('Sede Norte'), weekday: 2, start_time: '20:00', end_time: '21:00' },
    { discipline_id: disciplineByName.get('Ritmos latinos'), venue_id: venueByName.get('Sede Centro'), weekday: 3, start_time: '19:00', end_time: '20:00' },
    { discipline_id: disciplineByName.get('Vals'), venue_id: venueByName.get('Sede Norte'), weekday: 4, start_time: '20:00', end_time: '21:00' },
    { discipline_id: disciplineByName.get('Salsa'), venue_id: venueByName.get('Sede Centro'), weekday: 6, start_time: '11:00', end_time: '12:00' },
    { discipline_id: disciplineByName.get('Bachata'), venue_id: venueByName.get('Sede Norte'), weekday: 6, start_time: '12:30', end_time: '13:30' },
  ])
  if (schedulesError) throw schedulesError

  console.log('Insertando eventos...')
  const { error: eventsError } = await supabase.from('events').insert([
    {
      title: 'Noche Latina de Salsa y Bachata',
      category: 'social',
      venue_id: venueByName.get('Sede Centro'),
      starts_at: '2026-01-16T21:00:00-06:00',
      is_published: true,
    },
    {
      title: 'Workshop: Bachata en pareja',
      category: 'workshop',
      venue_id: venueByName.get('Sede Norte'),
      starts_at: '2026-02-07T12:00:00-06:00',
      is_published: true,
    },
    {
      title: 'Masterclass de ritmos latinos',
      category: 'masterclass',
      venue_id: venueByName.get('Sede Centro'),
      starts_at: '2026-02-21T17:00:00-06:00',
      is_published: true,
    },
    {
      title: 'Gala K\u2019PITAL Dance',
      category: 'showcase',
      venue_id: venueByName.get('Sede Norte'),
      starts_at: '2026-03-13T20:30:00-06:00',
      is_published: true,
    },
  ])
  if (eventsError) throw eventsError

  console.log('Insertando testimonios...')
  const { error: testimonialsError } = await supabase.from('testimonials').insert([
    {
      author_name: 'Valentina R.',
      event_category: 'XV años',
      quote:
        'Nunca pensé que aprendería un vals así en tres meses. Mis invitados todavía hablan de la entrada.',
      is_published: true,
    },
    {
      author_name: 'Mariana y Diego',
      event_category: 'Boda',
      quote:
        'Nuestro primer baile fue exactamente lo que soñamos. Nos acompañaron con paciencia en cada ensayo.',
      is_published: true,
    },
    {
      author_name: 'Andrea L.',
      event_category: 'Clases de baile',
      quote:
        'Llegué sin saber nada de salsa. Hoy disfruto cada fiesta y mi pareja de baile me pide más clases.',
      is_published: true,
    },
    {
      author_name: 'Generación 2026, Prepa Norte',
      event_category: 'Graduación',
      quote:
        'Coordinaron a sesenta alumnos y el montaje quedó increíble. Los padres se emocionaron desde la primera canción.',
      is_published: true,
    },
  ])
  if (testimonialsError) throw testimonialsError

  console.log('Seed de contenido completo.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

export const WHATSAPP_NUMBER = '525500000000'
export const PHONE_DISPLAY = '+52 55 0000 0000'
export const CONTACT_EMAIL = 'hola@kpitaldance.mx'
export const STUDIO_ADDRESS = 'Av. Insurgentes Sur 1234, Ciudad de México'
export const BUSINESS_HOURS = 'Lunes a sábado, 10:00 – 21:00 hrs'

export const UNDECIDED_PACKAGE_ID = 'por-definir'

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const generalWhatsAppUrl = buildWhatsAppUrl(
  'Hola, quisiera información sobre sus servicios.'
)

export type SocialNetwork = 'instagram' | 'tiktok' | 'facebook'

export interface SocialLink {
  network: SocialNetwork
  label: string
  href: string
}

export const socialLinks: SocialLink[] = [
  { network: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/kpitaldance' },
  { network: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@kpitaldance' },
  { network: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/kpitaldance' },
]

export const navLinks = [
  { label: 'Inicio', href: '/' },
  { label: 'XV años', href: '/xv-anos' },
  { label: 'Bodas', href: '/bodas' },
  { label: 'Graduaciones', href: '/graduaciones' },
  { label: 'Clases de baile', href: '/clases-de-baile' },
  { label: 'Eventos sociales', href: '/eventos-sociales' },
  { label: 'Contacto', href: '/#contacto' },
]

export type CategoryKind = 'quote' | 'classes' | 'events'

export interface ServicePackage {
  id: string
  name: string
  price: string
  description: string
  features: string[]
  highlighted?: boolean
}

export interface Category {
  slug: string
  href: string
  title: string
  summary: string
  intro: string
  metaDescription: string
  image: string
  kind: CategoryKind
  includes?: string[]
  packages?: ServicePackage[]
  isGroupQuote?: boolean
}

export const categories: Category[] = [
  {
    slug: 'xv-anos',
    href: '/xv-anos',
    title: 'XV años',
    summary: 'Vals, entrada y baile sorpresa coreografiados para tu gran noche.',
    intro:
      'Diseñamos un montaje a tu medida: vals, entrada y baile sorpresa con tu corte, ensayado paso a paso hasta que se sienta natural frente a tus invitados.',
    metaDescription:
      'Coreografías de vals, entrada y baile sorpresa para XV años, con ensayos personalizados y paquetes a tu medida.',
    image: '/images/cat-xv.png',
    kind: 'quote',
    includes: [
      'Coreografía de vals personalizada con tu música',
      'Ensayos con la quinceañera y su corte',
      'Asesoría de estilo para la entrada',
      'Dirección de ensayos generales antes del evento',
      'Video del montaje para tu recuerdo',
    ],
    packages: [
      {
        id: 'esencial',
        name: 'Esencial',
        price: '$18,500 MXN',
        description: 'Un vals sencillo y elegante.',
        features: ['Coreografía de vals', '6 ensayos presenciales', 'Video del ensayo final'],
      },
      {
        id: 'radiante',
        name: 'Radiante',
        price: '$32,000 MXN',
        description: 'Vals y entrada coreografiados.',
        features: [
          'Vals y entrada coreografiados',
          '12 ensayos presenciales',
          'Baile sorpresa con la corte',
          'Asesoría de vestuario',
        ],
        highlighted: true,
      },
      {
        id: 'majestuoso',
        name: 'Majestuoso',
        price: '$54,000 MXN',
        description: 'Montaje completo para toda la fiesta.',
        features: [
          'Montaje completo de la fiesta',
          '20 ensayos presenciales',
          'Coreografía grupal para la corte',
          'Dirección durante el evento',
          'Video profesional del montaje',
        ],
      },
    ],
  },
  {
    slug: 'bodas',
    href: '/bodas',
    title: 'Bodas',
    summary: 'Primer baile y coreografías grupales que hacen vibrar la pista.',
    intro:
      'Tu primer baile como esposos merece un momento único. Creamos una coreografía con la música que los define y, si lo deseas, un baile grupal con tus invitados.',
    metaDescription:
      'Primer baile y coreografías grupales para bodas, con ensayos en pareja y paquetes personalizados.',
    image: '/images/cat-bodas.png',
    kind: 'quote',
    includes: [
      'Coreografía del primer baile',
      'Ensayos en pareja en las fechas que elijan',
      'Baile sorpresa con familiares o amigos',
      'Asesoría de música y tiempos',
      'Video del primer baile',
    ],
    packages: [
      {
        id: 'primer-baile',
        name: 'Primer baile',
        price: '$14,000 MXN',
        description: 'Una coreografía romántica para los novios.',
        features: ['Coreografía del primer baile', '4 ensayos en pareja', 'Video del ensayo final'],
      },
      {
        id: 'romantico',
        name: 'Romántico',
        price: '$26,000 MXN',
        description: 'Primer baile y un baile sorpresa con sus invitados.',
        features: [
          'Primer baile coreografiado',
          '8 ensayos en pareja',
          'Baile sorpresa con familiares',
          'Asesoría de música y tiempos',
        ],
        highlighted: true,
      },
      {
        id: 'inolvidable',
        name: 'Inolvidable',
        price: '$45,000 MXN',
        description: 'Montaje completo para toda la recepción.',
        features: [
          'Primer baile y baile sorpresa',
          '15 ensayos presenciales',
          'Coreografía grupal para invitados',
          'Dirección durante la recepción',
          'Video profesional del montaje',
        ],
      },
    ],
  },
  {
    slug: 'graduaciones',
    href: '/graduaciones',
    title: 'Graduaciones',
    summary: 'Montajes grupales para que toda la generación suba al escenario con ritmo.',
    intro:
      'Coordinamos a tu grupo de alumnos con ensayos por equipos y una coreografía que cada quien pueda lucir el día de la ceremonia.',
    metaDescription:
      'Coreografías grupales para graduaciones, con ensayos por equipos y cotización según el número de alumnos.',
    image: '/images/cat-graduaciones.png',
    kind: 'quote',
    isGroupQuote: true,
    includes: [
      'Coreografía adaptada al número de alumnos',
      'Ensayos por equipos en su escuela o con nosotros',
      'Guía de vestuario y colores',
      'Dirección el día de la ceremonia',
      'Video grupal de la presentación',
    ],
    packages: [
      {
        id: 'basico',
        name: 'Básico',
        price: '$3,500 MXN por grupo',
        description: 'Una coreografía sencilla para todo el grupo.',
        features: ['Coreografía grupal', '3 ensayos generales', 'Video de ensayo'],
      },
      {
        id: 'plata',
        name: 'Plata',
        price: '$5,800 MXN por grupo',
        description: 'Coreografía con cambios de formación.',
        features: [
          'Coreografía con formaciones',
          '6 ensayos generales',
          'Guía de vestuario y colores',
          'Video de la presentación',
        ],
        highlighted: true,
      },
      {
        id: 'oro',
        name: 'Oro',
        price: '$9,000 MXN por grupo',
        description: 'Montaje completo con dirección en la ceremonia.',
        features: [
          'Coreografía con solos y formaciones',
          '10 ensayos generales',
          'Dirección el día de la ceremonia',
          'Video profesional de la presentación',
        ],
      },
    ],
  },
  {
    slug: 'clases-de-baile',
    href: '/clases-de-baile',
    title: 'Clases de baile',
    summary: 'Salsa, bachata, ritmos latinos y vals en grupos reducidos.',
    intro:
      'Aprende desde cero o perfecciona tu técnica con maestros que cuidan la postura, el ritmo y la conexión con tu pareja.',
    metaDescription:
      'Clases de salsa, bachata, ritmos latinos y vals en grupos reducidos, con horarios semanales e inscripción en línea.',
    image: '/images/cat-clases.png',
    kind: 'classes',
  },
  {
    slug: 'eventos-sociales',
    href: '/eventos-sociales',
    title: 'Eventos sociales',
    summary: 'Noches de baile, workshops y masterclasses para seguir aprendiendo.',
    intro:
      'Cada mes organizamos fiestas, talleres y funciones para bailar, conocer gente y seguir creciendo. Estos son los próximos.',
    metaDescription:
      'Próximos eventos sociales, workshops y masterclasses de K’PITAL Dance. Reserva tu boleto por WhatsApp.',
    image: '/images/cat-sociales.png',
    kind: 'events',
  },
]

export function getCategory(slug: string): Category {
  const category = categories.find((item) => item.slug === slug)
  if (!category) {
    throw new Error(`Unknown category: ${slug}`)
  }
  return category
}

export interface Discipline {
  id: string
  name: string
  description: string
  level: string
  image: string
}

export const disciplines: Discipline[] = [
  {
    id: 'salsa',
    name: 'Salsa',
    description: 'Ritmo, giros y conexión con tu pareja. La mejor opción para empezar.',
    level: 'Todos los niveles',
    image: '/images/disc-salsa.png',
  },
  {
    id: 'bachata',
    name: 'Bachata',
    description: 'Movimiento de cadera y conexión cercana, ideal para cualquier fiesta.',
    level: 'Básico a intermedio',
    image: '/images/disc-bachata.png',
  },
  {
    id: 'ritmos-latinos',
    name: 'Ritmos latinos',
    description: 'Cumbia, merengue y reguetón combinados para bailar con energía.',
    level: 'Todos los niveles',
    image: '/images/disc-ritmos.png',
  },
  {
    id: 'vals',
    name: 'Vals',
    description: 'Técnica clásica de salón para bodas, XV años y ocasiones especiales.',
    level: 'Básico',
    image: '/images/disc-vals.png',
  },
]

export interface ClassSession {
  id: string
  day: string
  time: string
  disciplineId: string
  level: string
  location: string
}

export const classSchedule: ClassSession[] = [
  { id: 'lun-salsa', day: 'Lunes', time: '19:00 – 20:00', disciplineId: 'salsa', level: 'Básico', location: 'Sede Centro' },
  { id: 'mar-bachata', day: 'Martes', time: '20:00 – 21:00', disciplineId: 'bachata', level: 'Intermedio', location: 'Sede Norte' },
  { id: 'mie-ritmos', day: 'Miércoles', time: '19:00 – 20:00', disciplineId: 'ritmos-latinos', level: 'Todos', location: 'Sede Centro' },
  { id: 'jue-vals', day: 'Jueves', time: '20:00 – 21:00', disciplineId: 'vals', level: 'Básico', location: 'Sede Norte' },
  { id: 'sab-salsa', day: 'Sábado', time: '11:00 – 12:00', disciplineId: 'salsa', level: 'Intermedio', location: 'Sede Centro' },
  { id: 'sab-bachata', day: 'Sábado', time: '12:30 – 13:30', disciplineId: 'bachata', level: 'Básico', location: 'Sede Norte' },
]

export interface SocialEvent {
  id: string
  title: string
  category: string
  date: string
  venue: string
  image: string
}

export const socialEvents: SocialEvent[] = [
  {
    id: 'noche-latina',
    title: 'Noche Latina de Salsa y Bachata',
    category: 'Social',
    date: 'Sábado 16 de enero · 21:00 hrs',
    venue: 'Foro Lumière, Centro',
    image: '/images/event-social.png',
  },
  {
    id: 'workshop-bachata',
    title: 'Workshop: Bachata en pareja',
    category: 'Workshop',
    date: 'Domingo 7 de febrero · 12:00 hrs',
    venue: 'Studio K’PITAL, Sede Norte',
    image: '/images/event-workshop.png',
  },
  {
    id: 'masterclass-ritmos',
    title: 'Masterclass de ritmos latinos',
    category: 'Masterclass',
    date: 'Sábado 21 de febrero · 17:00 hrs',
    venue: 'Teatro Ópera Azul',
    image: '/images/event-masterclass.png',
  },
  {
    id: 'gala-k-pital',
    title: 'Gala K’PITAL Dance',
    category: 'Gala',
    date: 'Viernes 13 de marzo · 20:30 hrs',
    venue: 'Auditorio Lumen',
    image: '/images/event-gala.png',
  },
]

export interface Testimonial {
  id: string
  name: string
  context: string
  initials: string
  quote: string
}

export const testimonials: Testimonial[] = [
  {
    id: 'valentina',
    name: 'Valentina R.',
    context: 'XV años',
    initials: 'VR',
    quote:
      'Nunca pensé que aprendería un vals así en tres meses. Mis invitados todavía hablan de la entrada.',
  },
  {
    id: 'mariana-diego',
    name: 'Mariana y Diego',
    context: 'Boda',
    initials: 'MD',
    quote:
      'Nuestro primer baile fue exactamente lo que soñamos. Nos acompañaron con paciencia en cada ensayo.',
  },
  {
    id: 'andrea',
    name: 'Andrea L.',
    context: 'Clases de baile',
    initials: 'AL',
    quote:
      'Llegué sin saber nada de salsa. Hoy disfruto cada fiesta y mi pareja de baile me pide más clases.',
  },
  {
    id: 'generacion',
    name: 'Generación 2026, Prepa Norte',
    context: 'Graduación',
    initials: 'PN',
    quote:
      'Coordinaron a sesenta alumnos y el montaje quedó increíble. Los padres se emocionaron desde la primera canción.',
  },
]

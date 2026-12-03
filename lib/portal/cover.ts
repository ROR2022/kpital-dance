const FALLBACK_BY_CATEGORY: Record<string, string> = {
  xv_anos: '/images/cat-xv.png',
  bodas: '/images/cat-bodas.png',
  graduaciones: '/images/cat-graduaciones.png',
}

/** Foto de portada del evento; si el admin no subió una, la imagen de su categoría. */
export function eventCoverImage(event: { hero_photo_url: string | null; category: string }) {
  return event.hero_photo_url || FALLBACK_BY_CATEGORY[event.category] || '/images/cat-xv.png'
}

import type { Metadata } from 'next'

/** Lo compartido por todas las páginas públicas (Next reemplaza `openGraph` completo, no lo fusiona). */
const SHARED_OPEN_GRAPH = { type: 'website', locale: 'es_MX', siteName: 'K’PITAL Dance' } as const

/** Rutas públicas indexables: alimentan sitemap.xml. */
export const PUBLIC_ROUTES = ['/', '/xv-anos', '/bodas', '/graduaciones', '/clases-de-baile', '/eventos-sociales'] as const

/** Metadata de una página pública: título, descripción, URL canónica y vista previa al compartir. */
export function publicPageMetadata({
  title,
  description,
  path,
}: {
  title?: string
  description: string
  path: (typeof PUBLIC_ROUTES)[number]
}): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { ...SHARED_OPEN_GRAPH, url: path, description, ...(title ? { title: `${title} | K’PITAL Dance` } : {}) },
  }
}

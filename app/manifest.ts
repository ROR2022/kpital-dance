import type { MetadataRoute } from 'next'

/** Manifest web: ícono y colores al "Agregar a pantalla de inicio" en Android/Chrome. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'K’PITAL Dance',
    short_name: 'K’PITAL',
    description: 'Montajes coreográficos para XV años, bodas, graduaciones y clases de baile.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0a',
    theme_color: '#0a0a0a',
    lang: 'es-MX',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}

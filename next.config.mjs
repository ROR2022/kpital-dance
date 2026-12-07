// Cabeceras de seguridad para todas las rutas. Sin CSP estricta: el sitio carga Supabase
// (REST + Realtime por WebSocket), Cloudinary y Vercel Analytics; una CSP
// mal ajustada rompería más de lo que protege. frame-ancestors sí: nadie debe enmarcar el sitio.
const securityHeaders = [
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  env: {
    // Identificador único de este deploy: Vercel expone el SHA del commit en build time. Se usa
    // tanto en el cliente (comparar contra /api/version) como en el propio endpoint del server,
    // para detectar cuándo hay una versión más nueva sin depender de caché del navegador/SW.
    NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now()),
  },
  async headers() {
    return [
      // El Service Worker nunca debe quedar cacheado por el navegador/CDN: si lo estuviera,
      // una actualización del SW podría tardar mucho en llegar a los dispositivos instalados.
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      { source: '/:path*', headers: securityHeaders },
    ]
  },
}

export default nextConfig

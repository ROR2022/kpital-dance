// Service Worker mínimo de K'PITAL Dance: cachea el app-shell del sitio público y assets
// estáticos para que sigan cargando sin conexión; NUNCA intercepta rutas con sesión/datos en
// vivo (admin, portal, instructor, auth, api) para no servir información obsoleta.
const CACHE_VERSION = 'v1'
const SHELL_CACHE = `kpital-shell-${CACHE_VERSION}`
const OFFLINE_URL = '/offline'

// Rutas que dependen de sesión o datos en vivo: el SW las deja pasar directo a la red, sin
// cachear nunca su respuesta.
const SESSION_PATH_PREFIXES = [
  '/admin',
  '/portal',
  '/instructor',
  '/api',
  '/auth',
  '/login',
  '/registro',
  '/perfil',
  '/cuenta-pendiente',
  '/recuperar-password',
  '/actualizar-password',
]

const PRECACHE_URLS = ['/', OFFLINE_URL, '/manifest.webmanifest']

function isSessionPath(pathname) {
  return SESSION_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== SHELL_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return // Supabase/Cloudinary/analytics: siempre red.
  if (isSessionPath(url.pathname)) return // Sesión/datos en vivo: nunca interceptar.

  // Navegación de páginas públicas: red primero, caché como respaldo, offline si todo falla.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy))
          return response
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(OFFLINE_URL)))
    )
    return
  }

  // Assets estáticos (hash de Next, inmutables): caché primero, red como respaldo.
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/brand/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone()
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy))
            return response
          })
      )
    )
  }
})

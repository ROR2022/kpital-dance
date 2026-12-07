'use client'

import { useEffect } from 'react'

const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000 // 30 min, para sesiones largas

/**
 * Registra el Service Worker (app-shell + offline) solo en producción y revisa activamente si
 * hay una versión más nueva del propio SW:
 * - Fuerza una revisión en cada montaje (apertura de la app), al reanudar (focus/pageshow/
 *   visibilitychange, más fiables que solo `visibilitychange` en iOS standalone) y cada 30 min.
 * - Si un nuevo SW toma control (controllerchange), recarga la página una sola vez.
 *
 * La detección de "hay contenido nuevo" basada en evidencia real (build-id del servidor) vive
 * en `VersionWatcher`, que decide si conviene recargar en silencio o solo avisar; este
 * componente se limita a mantener el Service Worker en sí mismo al día.
 */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return

    let reloaded = false
    let registration: ServiceWorkerRegistration | null = null

    const handleControllerChange = () => {
      if (reloaded) return
      reloaded = true
      window.location.reload()
    }

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)

    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        registration = reg
        // Revisa de inmediato si hay una versión más nueva del SW.
        reg.update().catch(() => {})
      })
      .catch((error) => {
        console.error('[pwa] no se pudo registrar el service worker', error)
      })

    const intervalId = window.setInterval(() => {
      registration?.update().catch(() => {})
    }, UPDATE_CHECK_INTERVAL_MS)

    const handleResume = () => registration?.update().catch(() => {})
    window.addEventListener('focus', handleResume)
    window.addEventListener('pageshow', handleResume)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') handleResume()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      window.removeEventListener('focus', handleResume)
      window.removeEventListener('pageshow', handleResume)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.clearInterval(intervalId)
    }
  }, [])

  return null
}

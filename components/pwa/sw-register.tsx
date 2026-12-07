'use client'

import { useEffect } from 'react'

const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000 // 30 min, para sesiones largas

/**
 * Registra el Service Worker (app-shell + offline) solo en producción y
 * asegura que cada vez que el usuario abra/reabra la app se detecten y
 * apliquen los últimos cambios desplegados:
 * - Fuerza una revisión de actualización en cada montaje (apertura de la app).
 * - Si un nuevo SW toma control (controllerchange), recarga la página una
 *   sola vez para que la pestaña abierta reciba el código más reciente.
 * - Revisa periódicamente por si la app queda abierta mucho tiempo.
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

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        registration?.update().catch(() => {})
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.clearInterval(intervalId)
    }
  }, [])

  return null
}

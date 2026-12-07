'use client'

import { useEffect } from 'react'

const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000 // 30 min, para sesiones largas
const STALE_AFTER_MS = 5 * 60 * 1000 // tras 5 min en background, forzar recarga al reanudar

/**
 * Registra el Service Worker (app-shell + offline) solo en producción y
 * asegura que cada vez que el usuario abra/reabra la app se detecten y
 * apliquen los últimos cambios desplegados:
 * - Fuerza una revisión de actualización en cada montaje (apertura de la app).
 * - Si un nuevo SW toma control (controllerchange), recarga la página una
 *   sola vez para que la pestaña abierta reciba el código más reciente.
 * - Revisa periódicamente por si la app queda abierta mucho tiempo.
 * - En iOS, al dejar la PWA en segundo plano (sin cerrarla), Safari no vuelve
 *   a navegar/fetch la página al reabrirla: solo reanuda el JS suspendido, así
 *   que `visibilitychange`/`registration.update()` no bastan. Por eso, si
 *   pasaron más de 5 min en background, se fuerza un reload real al volver
 *   (vía `pageshow`/`focus`, más fiables que `visibilitychange` en standalone).
 */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return

    let reloaded = false
    let registration: ServiceWorkerRegistration | null = null
    let hiddenAt: number | null = null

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

    const handleResume = () => {
      const wasHiddenSince = hiddenAt
      hiddenAt = null
      if (wasHiddenSince && Date.now() - wasHiddenSince > STALE_AFTER_MS) {
        // Estuvo suficiente tiempo en background: recarga real para traer
        // contenido y SW frescos (cubre el caso iOS de "resume sin fetch").
        window.location.reload()
        return
      }
      registration?.update().catch(() => {})
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleResume()
      } else {
        hiddenAt = Date.now()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    // `pageshow`/`focus` son más fiables que `visibilitychange` en iOS standalone.
    window.addEventListener('pageshow', handleResume)
    window.addEventListener('focus', handleResume)

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pageshow', handleResume)
      window.removeEventListener('focus', handleResume)
      window.clearInterval(intervalId)
    }
  }, [])

  return null
}

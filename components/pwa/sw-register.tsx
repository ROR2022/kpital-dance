'use client'

import { useEffect } from 'react'

/** Registra el Service Worker (app-shell + offline) solo en producción. */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return

    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('[pwa] no se pudo registrar el service worker', error)
    })
  }, [])

  return null
}

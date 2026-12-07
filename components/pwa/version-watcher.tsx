'use client'

import { RefreshCw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { isSessionPath } from '@/lib/pwa/session-paths'

const CHECK_INTERVAL_MS = 5 * 60 * 1000 // revisión periódica mientras la app está abierta
const CURRENT_BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID ?? ''
const BROADCAST_CHANNEL_NAME = 'kpital-version'

/**
 * Detecta deploys nuevos comparando el build-id horneado en este bundle contra el que
 * realmente está sirviendo el servidor (`/api/version`, siempre fresco). Se revisa al
 * reanudar la app (focus/pageshow/visibilitychange), cada 5 min mientras está abierta, y se
 * propaga entre pestañas vía BroadcastChannel.
 *
 * En páginas públicas recarga en silencio (sin riesgo de perder datos). En páginas con
 * sesión/formularios (ver `isSessionPath`) solo avisa con un banner discreto, para no cortar
 * una inscripción o cotización a medio llenar.
 */
export function VersionWatcher() {
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const notifiedRef = useRef(false)

  const handleNewVersion = useCallback(() => {
    if (notifiedRef.current) return
    notifiedRef.current = true

    if (isSessionPath(window.location.pathname)) {
      setUpdateAvailable(true)
    } else {
      window.location.reload()
    }
  }, [])

  const checkVersion = useCallback(async () => {
    if (!CURRENT_BUILD_ID || notifiedRef.current) return
    try {
      const res = await fetch('/api/version', { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json()) as { buildId: string | null }
      if (data.buildId && data.buildId !== CURRENT_BUILD_ID) {
        handleNewVersion()
      }
    } catch {
      // Sin red disponible: se reintenta en el siguiente trigger, no es un error a mostrar.
    }
  }, [handleNewVersion])

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !CURRENT_BUILD_ID) return

    const channel = 'BroadcastChannel' in window ? new BroadcastChannel(BROADCAST_CHANNEL_NAME) : null
    const handleChannelMessage = (event: MessageEvent) => {
      if (event.data === 'update-available') handleNewVersion()
    }
    channel?.addEventListener('message', handleChannelMessage)

    checkVersion()
    const intervalId = window.setInterval(checkVersion, CHECK_INTERVAL_MS)

    const handleResume = () => checkVersion()
    window.addEventListener('focus', handleResume)
    window.addEventListener('pageshow', handleResume)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkVersion()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', handleResume)
      window.removeEventListener('pageshow', handleResume)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      channel?.removeEventListener('message', handleChannelMessage)
      channel?.close()
    }
  }, [checkVersion, handleNewVersion])

  // Avisa a otras pestañas abiertas en cuanto esta detecta una versión nueva.
  useEffect(() => {
    if (!updateAvailable || !('BroadcastChannel' in window)) return
    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME)
    channel.postMessage('update-available')
    channel.close()
  }, [updateAvailable])

  if (!updateAvailable) return null

  return (
    <div
      role="status"
      className="fixed inset-x-4 top-4 z-[60] mx-auto flex max-w-sm items-center gap-3 rounded-lg border border-primary/40 bg-background p-3 shadow-lg shadow-black/40 sm:left-auto sm:right-6"
    >
      <RefreshCw aria-hidden="true" className="size-4 shrink-0 text-primary" />
      <p className="flex-1 text-sm text-foreground">Hay una nueva versión disponible.</p>
      <Button type="button" size="sm" onClick={() => window.location.reload()}>
        Actualizar
      </Button>
      <button
        type="button"
        aria-label="Cerrar aviso de actualización"
        onClick={() => setUpdateAvailable(false)}
        className="shrink-0 text-muted-foreground hover:text-foreground"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}

'use client'

import { RefreshCw } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { isSessionPath } from '@/lib/pwa/session-paths'

const PULL_THRESHOLD_PX = 70
const MAX_PULL_PX = 110

function isStandalone() {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
}

/**
 * Pull-to-refresh manual para la PWA instalada: en modo standalone (sin la barra del
 * navegador) no existe el gesto nativo de "jalar para actualizar" — solo el rebote visual.
 * Lo recreamos arrastrando desde el tope de la página; al soltar pasado el umbral, recarga
 * con contenido y versión más recientes (igual que el refresh nativo de otros navegadores).
 *
 * Solo se activa en páginas públicas (no `isSessionPath`): en formularios/áreas con sesión
 * un reload accidental podría perder datos sin guardar.
 */
export function PullToRefresh() {
  const pathname = usePathname()
  const [standalone, setStandalone] = useState(false)
  const [pullPx, setPullPx] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const gestureRef = useRef({ startY: null as number | null, pulling: false, pullPx: 0 })

  useEffect(() => {
    setStandalone(isStandalone())
  }, [])

  const enabled = standalone && !isSessionPath(pathname)

  useEffect(() => {
    if (!enabled) return

    const getScrollTop = () => window.scrollY || document.documentElement.scrollTop || 0

    function handleTouchStart(event: TouchEvent) {
      if (getScrollTop() > 0) return
      gestureRef.current.startY = event.touches[0].clientY
      gestureRef.current.pulling = true
    }

    function handleTouchMove(event: TouchEvent) {
      const state = gestureRef.current
      if (!state.pulling || state.startY === null) return
      if (getScrollTop() > 0) {
        state.pulling = false
        state.pullPx = 0
        setPullPx(0)
        return
      }
      const delta = event.touches[0].clientY - state.startY
      if (delta <= 0) {
        state.pullPx = 0
        setPullPx(0)
        return
      }
      event.preventDefault() // frena el rebote nativo mientras mostramos nuestro indicador
      const clamped = Math.min(delta, MAX_PULL_PX)
      state.pullPx = clamped
      setPullPx(clamped)
    }

    function handleTouchEnd() {
      const state = gestureRef.current
      if (!state.pulling) return
      state.pulling = false
      state.startY = null
      const reachedThreshold = state.pullPx >= PULL_THRESHOLD_PX
      state.pullPx = 0
      if (reachedThreshold) {
        setRefreshing(true)
        window.location.reload()
      } else {
        setPullPx(0)
      }
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: false })
    window.addEventListener('touchend', handleTouchEnd)
    window.addEventListener('touchcancel', handleTouchEnd)

    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('touchcancel', handleTouchEnd)
    }
  }, [enabled])

  if (!enabled || (pullPx === 0 && !refreshing)) return null

  const progress = Math.min(pullPx / PULL_THRESHOLD_PX, 1)

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center overflow-hidden"
      style={{ height: refreshing ? 56 : pullPx }}
    >
      <div className="flex size-14 items-center justify-center">
        <RefreshCw
          className={`size-6 text-primary ${refreshing ? 'animate-spin' : ''}`}
          style={refreshing ? undefined : { transform: `rotate(${progress * 360}deg)`, opacity: progress }}
        />
      </div>
    </div>
  )
}

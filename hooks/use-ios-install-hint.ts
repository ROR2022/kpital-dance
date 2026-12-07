'use client'

import { useEffect, useState } from 'react'

const DISMISSED_KEY = 'kpital-ios-install-hint-dismissed'

function isIos() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
}

function isStandalone() {
  // iOS Safari expone `navigator.standalone`; el resto usa la media query `display-mode`.
  return (
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches
  )
}

/**
 * Safari/iOS no dispara `beforeinstallprompt`: la única forma de instalar es manual (Compartir →
 * Agregar a inicio). Este hook decide si mostrar un aviso con esas instrucciones.
 */
export function useIosInstallHint() {
  const [shouldShow, setShouldShow] = useState(false)

  useEffect(() => {
    if (!isIos() || isStandalone()) return
    if (window.localStorage.getItem(DISMISSED_KEY) === '1') return
    setShouldShow(true)
  }, [])

  function dismiss() {
    window.localStorage.setItem(DISMISSED_KEY, '1')
    setShouldShow(false)
  }

  return { shouldShow, dismiss }
}

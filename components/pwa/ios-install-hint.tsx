'use client'

import { Share, SquarePlus, X } from 'lucide-react'
import { useIosInstallHint } from '@/hooks/use-ios-install-hint'

/** Aviso para iPhone/iPad: Safari no ofrece instalación automática, hay que guiar al usuario por
 * el flujo manual (Compartir → Agregar a inicio). Se recuerda en localStorage si ya lo cerró. */
export function IosInstallHint() {
  const { shouldShow, dismiss } = useIosInstallHint()
  if (!shouldShow) return null

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm items-start gap-3 rounded-lg border border-border bg-background p-4 shadow-lg shadow-black/50 sm:left-auto sm:right-6 sm:bottom-6"
    >
      <SquarePlus aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
      <p className="text-sm text-muted-foreground">
        Instala K’PITAL Dance: toca <Share aria-hidden="true" className="inline size-3.5 align-text-bottom" />{' '}
        <strong className="text-foreground">Compartir</strong> y luego{' '}
        <strong className="text-foreground">Agregar a inicio</strong>.
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Cerrar aviso de instalación"
        className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}

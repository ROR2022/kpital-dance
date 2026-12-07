'use client'

import { Download } from 'lucide-react'
import { useInstallPrompt } from '@/hooks/use-install-prompt'

/** Botón flotante "Instalar app" (Android/desktop Chrome): solo se muestra si el navegador ya
 * disparó `beforeinstallprompt` y la app no está instalada. En iOS no aparece nunca (ver
 * `IosInstallHint`, que cubre ese caso con instrucciones manuales). */
export function InstallButton() {
  const { canInstall, promptInstall } = useInstallPrompt()
  if (!canInstall) return null

  return (
    <button
      type="button"
      onClick={promptInstall}
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-sm font-medium shadow-lg shadow-black/50 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:left-6 sm:bottom-6"
    >
      <Download aria-hidden="true" className="size-4" />
      Instalar app
    </button>
  )
}

'use client'

import { WifiOff } from 'lucide-react'
import { Monogram } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'

export default function OfflinePage() {
  return (
    <main id="main" className="grid min-h-screen place-items-center bg-background px-4 py-16">
      <div className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
        <Monogram size="lg" preload />
        <WifiOff aria-hidden="true" className="size-8 text-muted-foreground" />
        <div className="space-y-1">
          <h1 className="font-serif text-2xl">Sin conexión</h1>
          <p className="text-sm text-muted-foreground">
            Revisa tu internet e inténtalo de nuevo. Lo que ya habías visitado seguirá disponible.
          </p>
        </div>
        <Button onClick={() => window.location.reload()} className="w-full">
          Reintentar
        </Button>
      </div>
    </main>
  )
}

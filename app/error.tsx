'use client'

import { RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'

/** Error inesperado en cualquier página: se registra y se ofrece reintentar sin perder la sesión. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[app] error no controlado', error)
  }, [error])

  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6 py-16 text-center">
      <div className="grid justify-items-center gap-5">
        <h1 className="font-serif text-3xl">Algo salió mal</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Tuvimos un problema al cargar esta página. Intenta de nuevo; si sigue fallando, escríbenos.
        </p>
        {error.digest && <p className="font-mono text-xs text-muted-foreground">Código: {error.digest}</p>}
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="lg" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Reintentar
          </Button>
          <Link href="/" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  )
}

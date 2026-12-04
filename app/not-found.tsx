import type { Metadata } from 'next'
import Link from 'next/link'
import { Monogram } from '@/components/layout/brand-mark'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6 py-16 text-center">
      <div className="grid justify-items-center gap-5">
        <Monogram size="md" />
        <p className="font-serif text-6xl text-primary">404</p>
        <h1 className="font-serif text-2xl">No encontramos esta página</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Puede que el enlace esté incompleto o que la página ya no exista.
        </p>
        <Link href="/" className={buttonVariants({ size: 'lg' })}>
          Ir al inicio
        </Link>
      </div>
    </main>
  )
}

import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Monogram } from '@/components/layout/brand-mark'
import { Button } from '@/components/ui/button'
import { confirmRecoveryLink } from './actions'

export const metadata: Metadata = {
  title: 'Confirmar acceso',
  robots: { index: false, follow: false },
}

/**
 * Página intermedia del enlace de recuperación/confirmación por correo. No verifica el token
 * automáticamente (eso requeriría solo un GET, fácil de pre-visitar por escáneres de correo);
 * espera un clic real en el botón, que dispara `confirmRecoveryLink` como Server Action.
 */
export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; next?: string }>
}) {
  const { token_hash: tokenHash, type, next } = await searchParams

  if (!tokenHash || !type) {
    redirect('/recuperar-password?error=enlace_invalido')
  }

  return (
    <main id="main" className="grid min-h-screen place-items-center bg-background px-4 py-16">
      <div className="w-full max-w-sm space-y-8 text-center">
        <div className="flex flex-col items-center gap-4">
          <Monogram size="lg" preload />
          <div className="space-y-1">
            <h1 className="font-serif text-2xl">Confirma tu acceso</h1>
            <p className="text-sm text-muted-foreground">
              Por seguridad, confirma con un clic que fuiste tú quien solicitó este enlace antes
              de continuar.
            </p>
          </div>
        </div>

        <form action={confirmRecoveryLink} className="grid gap-4 rounded-lg border border-border bg-background p-6">
          <input type="hidden" name="token_hash" value={tokenHash} />
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="next" value={next ?? '/'} />
          <Button type="submit" size="lg" className="w-full">
            Continuar
          </Button>
        </form>
      </div>
    </main>
  )
}

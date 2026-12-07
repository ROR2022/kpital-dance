import Link from 'next/link'
import { BackHomeLink } from '@/components/auth/back-home-link'
import { Monogram } from '@/components/layout/brand-mark'
import { RegisterForm } from './register-form'

export default function RegistroPage() {
  return (
    <main id="main" className="relative grid min-h-screen place-items-center bg-background px-4 py-16">
      <BackHomeLink />
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Monogram size="lg" preload />
          <div className="space-y-1">
            <h1 className="font-serif text-2xl">Crear cuenta</h1>
            <p className="text-sm text-muted-foreground">
              Para clientes e instructores. Un administrador activará tu acceso.
            </p>
          </div>
        </div>

        <RegisterForm />

        <p className="text-center text-sm text-muted-foreground">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="underline underline-offset-4">
            Inicia sesión
          </Link>
        </p>
      </div>
    </main>
  )
}

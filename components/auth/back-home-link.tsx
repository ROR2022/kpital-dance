import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

/** Salida discreta hacia el home en las páginas de autenticación: si el usuario se arrepiente
 * de iniciar sesión/registrarse/recuperar su contraseña, no debería quedar "atrapado" ahí. */
export function BackHomeLink() {
  return (
    <Link
      href="/"
      className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:top-6 sm:left-6"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Volver al inicio
    </Link>
  )
}

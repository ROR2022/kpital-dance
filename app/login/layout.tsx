import type { Metadata } from 'next'

// La página es un Client Component: su metadata vive aquí.
export const metadata: Metadata = {
  title: 'Iniciar sesión',
  robots: { index: false, follow: false },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children
}

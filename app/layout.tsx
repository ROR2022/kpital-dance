import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { InstallButton } from '@/components/pwa/install-button'
import { IosInstallHint } from '@/components/pwa/ios-install-hint'
import { PullToRefresh } from '@/components/pwa/pull-to-refresh'
import { SwRegister } from '@/components/pwa/sw-register'
import { VersionWatcher } from '@/components/pwa/version-watcher'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

// Íconos y vista previa al compartir salen de archivos en app/ (convención de Next):
// favicon.ico, icon.png, apple-icon.png, opengraph-image.jpg y manifest.ts. Ver public/brand/.
export const metadata: Metadata = {
  // URLs absolutas para la imagen de vista previa (WhatsApp, Facebook…). En Vercel, define
  // NEXT_PUBLIC_SITE_URL con el dominio real.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'K’PITAL Dance | Montajes coreográficos y clases de baile',
    template: '%s | K’PITAL Dance',
  },
  description:
    'Coreografías para XV años, bodas, graduaciones y eventos, además de clases de salsa, bachata, ritmos latinos y vals.',
  applicationName: 'K’PITAL Dance',
  appleWebApp: { title: 'K’PITAL Dance', statusBarStyle: 'black-translucent' },
  openGraph: {
    type: 'website',
    locale: 'es_MX',
    siteName: 'K’PITAL Dance',
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // data-scroll-behavior: Next desactiva el scroll suave de globals.css durante los cambios de ruta.
    <html lang="es" className={`${inter.variable} ${playfair.variable}`} data-scroll-behavior="smooth">
      <body className="bg-background font-sans text-foreground antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Saltar al contenido
        </a>
        {children}
        <SwRegister />
        <VersionWatcher />
        <PullToRefresh />
        <InstallButton />
        <IosInstallHint />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

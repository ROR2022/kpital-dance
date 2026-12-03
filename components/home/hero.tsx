import Image from 'next/image'
import Link from 'next/link'
import { Monogram, Wordmark } from '@/components/layout/brand-mark'
import { StarField } from '@/components/layout/star-field'
import { buttonVariants } from '@/components/ui/button'
import { buildWhatsAppHref, getSiteSettings } from '@/lib/site-settings'

export async function Hero() {
  const settings = await getSiteSettings()
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Image
        src="/images/hero-bg.png"
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-background/40 via-background/70 to-background"
      />
      <StarField className="-z-10 opacity-60" />

      <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-5xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
        <Monogram
          size="lg"
          preload
          className="motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-1000"
        />
        <Wordmark className="mt-8 text-sm sm:text-base" />
        <h1
          id="hero-title"
          className="mt-8 font-serif text-4xl leading-tight text-balance sm:text-6xl"
        >
          Bailamos tus momentos más importantes
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          Montajes coreográficos para XV años, bodas, graduaciones y eventos, además de clases de
          salsa, bachata, ritmos latinos y vals.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="#categorias" className={buttonVariants({ size: 'lg' })}>
            Explorar servicios
          </Link>
          <a
            href={buildWhatsAppHref(settings)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            Escribir por WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}

import Image from 'next/image'
import { cn } from '@/lib/utils'

/*
 * Marca oficial de K’PITAL Dance (extraída de logoKpital01.jpeg, ver public/brand/).
 * Estos dos componentes son la ÚNICA fuente del logo en la app: header, footer, hero, login y
 * admin los usan, así que cambiar el archivo aquí lo cambia en todos lados.
 */

const monogramSizes = {
  sm: 'size-9',
  md: 'size-12',
  lg: 'size-28 sm:size-36',
} as const

interface MonogramProps {
  size?: keyof typeof monogramSizes
  className?: string
  /** Precarga la imagen: úsalo solo donde el logo es lo primero que se ve (hero, login). */
  preload?: boolean
}

/** Monograma "KD" dorado con fondo transparente. Decorativo: el nombre lo da el Wordmark o un aria-label. */
export function Monogram({ size = 'md', className, preload }: MonogramProps) {
  return (
    <Image
      src="/brand/logo-mark.png"
      width={384}
      height={366}
      alt=""
      aria-hidden="true"
      preload={preload}
      className={cn('shrink-0 object-contain', monogramSizes[size], className)}
    />
  )
}

/**
 * Texto "K’PITAL DANCE" con la tipografía original del logo. Su alto sigue al tamaño de letra
 * del contenedor (1.15em), así que se escala con las mismas clases de antes: text-xs, text-sm…
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center', className)}>
      <Image
        src="/brand/logo-wordmark.png"
        width={669}
        height={75}
        alt="K’PITAL DANCE"
        className="h-[1.15em] w-auto"
      />
    </span>
  )
}

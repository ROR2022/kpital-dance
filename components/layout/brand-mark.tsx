import { cn } from '@/lib/utils'

const monogramSizes = {
  sm: 'size-9 text-sm',
  md: 'size-12 text-base',
  lg: 'size-28 text-3xl sm:size-36 sm:text-5xl',
} as const

interface MonogramProps {
  size?: keyof typeof monogramSizes
  className?: string
}

export function Monogram({ size = 'md', className }: MonogramProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'gold-text grid shrink-0 place-items-center rounded-full border border-primary font-serif tracking-wide',
        monogramSizes[size],
        className
      )}
    >
      KD
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('gold-text font-serif tracking-[0.3em] uppercase', className)}>
      K’PITAL DANCE
    </span>
  )
}

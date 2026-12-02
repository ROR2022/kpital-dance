import { cn } from '@/lib/utils'

export function StarField({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('starfield pointer-events-none absolute inset-0', className)}
    />
  )
}

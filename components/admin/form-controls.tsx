'use client'

import { Loader2 } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Mismo look que <Input>, para <select> nativo (accesible y sin JS extra). */
export const selectClassName =
  'h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2 py-1 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm'

export function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn(selectClassName, className)} {...props} />
}

export function SubmitButton({
  children,
  pendingLabel = 'Guardando…',
  ...props
}: ComponentProps<typeof Button> & { pendingLabel?: string }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
      {pending ? pendingLabel : children}
    </Button>
  )
}

export function FormMessage({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  )
}

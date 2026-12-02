import { AlertCircle } from 'lucide-react'

interface FieldErrorProps {
  id: string
  message?: string
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null

  return (
    <p id={id} className="flex items-center gap-2 text-sm text-destructive">
      <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
      {message}
    </p>
  )
}

'use client'

import { Copy } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

/** Muestra usuario/contraseña generados UNA sola vez, con botón para copiar el mensaje de WhatsApp. */
export function CredentialsReveal({
  credentials,
  siteUrl,
  greeting = '¡Hola! Ya puedes entrar a K’PITAL Dance.',
}: {
  credentials: { email: string; password: string }
  siteUrl: string
  greeting?: string
}) {
  const [copied, setCopied] = useState(false)
  const message = `${greeting}\n\nEntra a ${siteUrl}/login\nUsuario: ${credentials.email}\nContraseña: ${credentials.password}`

  return (
    <div role="status" className="grid gap-3 rounded-lg border border-primary/40 bg-primary/5 p-4">
      <p className="text-sm text-muted-foreground">
        Comparte estos datos. <strong className="text-foreground">La contraseña no se volverá a mostrar.</strong>
      </p>
      <dl className="grid gap-1 font-mono text-sm">
        <div className="flex gap-2">
          <dt className="text-muted-foreground">Usuario:</dt>
          <dd>{credentials.email}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted-foreground">Contraseña:</dt>
          <dd>{credentials.password}</dd>
        </div>
      </dl>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={async () => {
          await navigator.clipboard.writeText(message)
          setCopied(true)
        }}
      >
        <Copy aria-hidden="true" />
        {copied ? 'Copiado' : 'Copiar mensaje'}
      </Button>
    </div>
  )
}

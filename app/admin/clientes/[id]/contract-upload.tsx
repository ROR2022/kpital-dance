'use client'

import { FileUp, Loader2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { slugify } from '@/lib/admin/form-parse'
import { createClient } from '@/lib/supabase/client'
import { registerContract } from '../actions'

const MAX_BYTES = 10 * 1024 * 1024

/**
 * Sube el PDF directo del navegador al bucket privado `contracts` (RLS: solo admin escribe)
 * y después registra la fila con una Server Action. Así el archivo no pasa por el servidor de
 * Next ni choca con el límite de 1 MB de las Server Actions.
 */
export function ContractUpload({ eventId }: { eventId: string }) {
  const [status, setStatus] = useState<'idle' | 'uploading'>('idle')
  const [error, setError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    if (file.type !== 'application/pdf') return setError('El contrato debe ser un PDF.')
    if (file.size > MAX_BYTES) return setError('El PDF pesa más de 10 MB.')

    setStatus('uploading')
    const baseName = slugify(file.name.replace(/\.pdf$/i, '')) || 'contrato'
    const path = `${eventId}/${Date.now()}-${baseName}.pdf`
    const supabase = createClient()
    const { error: uploadError } = await supabase.storage
      .from('contracts')
      .upload(path, file, { contentType: 'application/pdf' })

    if (uploadError) {
      setError(`No se pudo subir el archivo: ${uploadError.message}`)
    } else {
      const result = await registerContract(eventId, path)
      if (result.message) setError(result.message)
    }
    setStatus('idle')
    if (input.current) input.current.value = ''
  }

  return (
    <div className="grid gap-2">
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        disabled={status === 'uploading'}
        onClick={() => input.current?.click()}
        className="w-fit"
      >
        {status === 'uploading' ? <Loader2 aria-hidden="true" className="animate-spin" /> : <FileUp aria-hidden="true" />}
        {status === 'uploading' ? 'Subiendo…' : 'Subir contrato (PDF)'}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

'use client'

import { ImageUp, Loader2, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { uploadToCloudinaryUnsigned } from '@/lib/cloudinary'

interface ImageFieldProps {
  name: string
  /** id del input visible (para el <label>); por defecto, el name. */
  id?: string
  defaultValue?: string
  invalid?: boolean
  describedBy?: string
  /** 'image' muestra vista previa; 'video' solo la URL. */
  accept?: 'image' | 'video'
  onUploaded?: (url: string) => void
}

/**
 * Campo de URL con botón para subir a Cloudinary (preset unsigned). El valor final viaja en
 * un input normal, así que también se puede pegar una URL a mano.
 */
export function ImageField({
  name,
  id,
  defaultValue = '',
  invalid,
  describedBy,
  accept = 'image',
  onUploaded,
}: ImageFieldProps) {
  const [url, setUrl] = useState(defaultValue)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const inputId = useId()

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    setIsUploading(true)
    try {
      const result = await uploadToCloudinaryUnsigned(file)
      setUrl(result.secure_url)
      onUploaded?.(result.secure_url)
    } catch {
      setError('No se pudo subir el archivo. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setIsUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <div className="grid gap-2">
      <div className="flex gap-2">
        <Input
          id={id ?? name}
          name={name}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://res.cloudinary.com/…"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        />
        <input
          ref={fileInput}
          id={inputId}
          type="file"
          accept={accept === 'image' ? 'image/*' : 'video/*'}
          // Lo abre el botón «Subir»; fuera del árbol de accesibilidad para no duplicar el control.
          hidden
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          disabled={isUploading}
          onClick={() => fileInput.current?.click()}
        >
          {isUploading ? <Loader2 aria-hidden="true" className="animate-spin" /> : <ImageUp aria-hidden="true" />}
          {isUploading ? 'Subiendo…' : 'Subir'}
        </Button>
        {url && (
          <Button type="button" variant="ghost" size="icon" onClick={() => setUrl('')} aria-label="Quitar archivo">
            <X aria-hidden="true" />
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {accept === 'image' && url && (
        // eslint-disable-next-line @next/next/no-img-element -- vista previa de URL arbitraria
        <img src={url} alt="Vista previa" className="h-32 w-fit rounded-md border border-border object-cover" />
      )}
    </div>
  )
}

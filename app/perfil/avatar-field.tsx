'use client'

import { Loader2, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/ui/user-avatar'
import { uploadToCloudinaryUnsigned } from '@/lib/cloudinary'

interface AvatarFieldProps {
  name: string
  defaultValue?: string | null
  displayName?: string | null
}

/** Foto de perfil: sube a Cloudinary (preset unsigned) y viaja como URL en un input oculto. */
export function AvatarField({ name, defaultValue = '', displayName }: AvatarFieldProps) {
  const [url, setUrl] = useState(defaultValue ?? '')
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    setIsUploading(true)
    try {
      const result = await uploadToCloudinaryUnsigned(file)
      setUrl(result.secure_url)
    } catch {
      setError('No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setIsUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <div className="flex items-center gap-4">
      <input type="hidden" name={name} value={url} />
      <UserAvatar url={url} name={displayName} size="lg" />
      <div className="grid gap-2">
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={isUploading} onClick={() => fileInput.current?.click()}>
            {isUploading ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Upload aria-hidden="true" />}
            {isUploading ? 'Subiendo…' : url ? 'Cambiar foto' : 'Subir foto'}
          </Button>
          {url && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setUrl('')} className="text-muted-foreground">
              <Trash2 aria-hidden="true" />
              Quitar
            </Button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

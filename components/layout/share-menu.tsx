'use client'

import { Check, Copy, Download, Share2 } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState, type ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

// URL canónica, no `window.location.origin`: si el día de mañana se usa un dominio propio,
// basta con actualizar NEXT_PUBLIC_SITE_URL (ya es la convención en /perfil, /registro, etc.)
// y regenerar `public/qr-kpital-dance.png` para que apunte al dominio nuevo.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kpital-dance.vercel.app'
const QR_IMAGE_PATH = '/qr-kpital-dance.png'
const SHARE_TITLE = 'K’PITAL Dance'
const SHARE_TEXT = 'Agenda tus clases y da seguimiento a tu evento con K’PITAL Dance.'

/** Diálogo de "Compartir": enlace + QR estático (`public/qr-kpital-dance.png`) y, cuando el
 * navegador lo soporta, la hoja nativa de compartir con el QR adjunto como imagen real. */
export function ShareMenu({ trigger }: { trigger: ReactElement }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [canShare, setCanShare] = useState(false)

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SITE_URL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('[compartir] no se pudo copiar el enlace', error)
    }
  }

  async function handleNativeShare() {
    try {
      // Intenta adjuntar la imagen del QR como archivo real (Web Share API nivel 2): así quien
      // reciba el share sí ve el QR, no solo el link.
      const response = await fetch(QR_IMAGE_PATH)
      const blob = await response.blob()
      const file = new File([blob], 'kpital-dance-qr.png', { type: blob.type || 'image/png' })

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SITE_URL, files: [file] })
        return
      }
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SITE_URL })
      }
    } catch (error) {
      if ((error as DOMException)?.name !== 'AbortError') {
        console.error('[compartir] no se pudo compartir', error)
      }
      // AbortError: el usuario canceló la hoja de compartir, no es un error que deba mostrarse.
    }
  }

  function handleDownloadQr() {
    const link = document.createElement('a')
    link.download = 'kpital-dance-qr.png'
    link.href = QR_IMAGE_PATH
    link.click()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Compartir K’PITAL Dance</DialogTitle>
          <DialogDescription>Comparte el enlace o escanea el código QR para abrir la app.</DialogDescription>
        </DialogHeader>

        <div className="grid place-items-center gap-4">
          <Image
            src={QR_IMAGE_PATH}
            alt="Código QR para abrir K’PITAL Dance"
            width={220}
            height={220}
            className="rounded-lg border border-border"
          />

          <div className="w-full truncate rounded-md border border-border bg-muted/40 px-3 py-2 text-center text-xs text-muted-foreground">
            {SITE_URL}
          </div>

          <div className="grid w-full grid-cols-2 gap-2">
            <Button type="button" variant="outline" onClick={handleCopy}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? 'Copiado' : 'Copiar enlace'}
            </Button>
            <Button type="button" variant="outline" onClick={handleDownloadQr}>
              <Download aria-hidden="true" />
              Descargar QR
            </Button>
          </div>

          {canShare && (
            <Button type="button" className="w-full" onClick={handleNativeShare}>
              <Share2 aria-hidden="true" />
              Compartir…
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

'use client'

import QRCode from 'qrcode'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactElement } from 'react'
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
// basta con actualizar NEXT_PUBLIC_SITE_URL (ya es la convención en /perfil, /registro, etc.).
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kpital-dance.vercel.app'
const SHARE_TITLE = 'K’PITAL Dance'
const SHARE_TEXT = 'Agenda tus clases y da seguimiento a tu evento con K’PITAL Dance.'

/** Diálogo de "Compartir": enlace + QR (generados en el cliente, siempre con la URL real) y,
 * cuando el navegador lo soporta (sobre todo en móvil), la hoja nativa de compartir. */
export function ShareMenu({ trigger }: { trigger: ReactElement }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [canShare, setCanShare] = useState(false)

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  useEffect(() => {
    if (!open || !canvasRef.current) return
    QRCode.toCanvas(canvasRef.current, SITE_URL, {
      width: 220,
      margin: 1,
      color: { dark: '#0a0a0a', light: '#ffffff' },
    }).catch((error) => console.error('[compartir] no se pudo generar el QR', error))
  }, [open])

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
      await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SITE_URL })
    } catch {
      // El usuario canceló la hoja de compartir: no es un error que deba mostrarse.
    }
  }

  function handleDownloadQr() {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'kpital-dance-qr.png'
    link.href = canvas.toDataURL('image/png')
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
          <canvas ref={canvasRef} width={220} height={220} className="rounded-lg border border-border" />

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

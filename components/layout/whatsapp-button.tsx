import { generalWhatsAppUrl } from '@/lib/mock-data'
import { SocialIcon } from './social-icons'

export function WhatsAppButton() {
  return (
    <a
      href={generalWhatsAppUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed right-4 bottom-4 z-50 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-black/50 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:right-6 sm:bottom-6"
    >
      <SocialIcon network="whatsapp" className="size-7" />
    </a>
  )
}

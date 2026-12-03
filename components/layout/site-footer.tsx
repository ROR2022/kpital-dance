import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { buildWhatsAppHref, getSiteSettings, getSocialLinks } from '@/lib/site-settings'
import { Monogram, Wordmark } from './brand-mark'
import { SocialIcon } from './social-icons'

export async function SiteFooter() {
  const settings = await getSiteSettings()
  const socialLinks = getSocialLinks(settings)

  return (
    <footer id="contacto" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Monogram />
            <Wordmark className="text-sm" />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Coreografía, técnica y acompañamiento en cada etapa de tu historia en la pista.
          </p>
        </div>

        <div>
          <h2 className="font-serif text-xl">Contacto</h2>
          <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <a
                href={buildWhatsAppHref(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                {settings.phone_display} por WhatsApp
              </a>
            </li>
            <li className="flex gap-3">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <a href={`mailto:${settings.contact_email}`} className="transition-colors hover:text-foreground">
                {settings.contact_email}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{settings.studio_address}</span>
            </li>
            <li className="flex gap-3">
              <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{settings.business_hours}</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-xl">Síguenos</h2>
          <ul className="mt-5 flex gap-3">
            {socialLinks.map((link) => (
              <li key={link.network}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${link.label} de K’PITAL Dance`}
                  className="grid size-11 place-items-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <SocialIcon network={link.network} className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-muted-foreground sm:px-6 lg:px-8">
          © {new Date().getFullYear()} K’PITAL Dance. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}

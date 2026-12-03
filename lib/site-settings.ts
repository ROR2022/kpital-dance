import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import {
  BUSINESS_HOURS,
  CONTACT_EMAIL,
  PHONE_DISPLAY,
  STUDIO_ADDRESS,
  WHATSAPP_NUMBER,
  socialLinks,
} from '@/lib/mock-data'

/*
 * Ajustes del sitio editables desde /admin/ajustes (tabla `settings`, clave/valor).
 * Si una clave no existe en la base, se usa el valor por defecto de abajo, así el sitio nunca
 * queda sin teléfono o redes aunque la tabla esté vacía.
 */

export const SETTING_FIELDS = [
  {
    key: 'whatsapp_number',
    label: 'Número de WhatsApp',
    help: 'Con lada de país, solo dígitos. Ej. 5215512345678',
    fallback: WHATSAPP_NUMBER,
  },
  { key: 'phone_display', label: 'Teléfono (como se muestra)', help: 'Ej. +52 55 1234 5678', fallback: PHONE_DISPLAY },
  { key: 'contact_email', label: 'Correo de contacto', help: '', fallback: CONTACT_EMAIL },
  { key: 'studio_address', label: 'Dirección del estudio', help: '', fallback: STUDIO_ADDRESS },
  { key: 'business_hours', label: 'Horario de atención', help: '', fallback: BUSINESS_HOURS },
  {
    key: 'instagram_url',
    label: 'Instagram',
    help: 'URL completa del perfil.',
    fallback: socialLinks.find((link) => link.network === 'instagram')?.href ?? '',
  },
  {
    key: 'tiktok_url',
    label: 'TikTok',
    help: 'URL completa del perfil.',
    fallback: socialLinks.find((link) => link.network === 'tiktok')?.href ?? '',
  },
  {
    key: 'facebook_url',
    label: 'Facebook',
    help: 'URL completa de la página.',
    fallback: socialLinks.find((link) => link.network === 'facebook')?.href ?? '',
  },
] as const

export type SettingKey = (typeof SETTING_FIELDS)[number]['key']
export type SiteSettings = Record<SettingKey, string>

const fallbacks = Object.fromEntries(SETTING_FIELDS.map((field) => [field.key, field.fallback])) as SiteSettings

/** Una sola consulta por request (React cache), compartida por header, footer, hero, etc. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = await createClient()
  const { data } = await supabase.from('settings').select('key, value')
  const stored = Object.fromEntries((data ?? []).filter((row) => row.value).map((row) => [row.key, row.value]))
  return { ...fallbacks, ...stored }
})

export function buildWhatsAppHref(settings: SiteSettings, message = 'Hola, quisiera información sobre sus servicios.') {
  return `https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

export function getSocialLinks(settings: SiteSettings) {
  return [
    { network: 'instagram' as const, label: 'Instagram', href: settings.instagram_url },
    { network: 'tiktok' as const, label: 'TikTok', href: settings.tiktok_url },
    { network: 'facebook' as const, label: 'Facebook', href: settings.facebook_url },
  ].filter((link) => link.href)
}

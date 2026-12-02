import type { ReactNode } from 'react'
import type { SocialNetwork } from '@/lib/mock-data'

const iconShapes: Record<SocialNetwork | 'whatsapp', ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  tiktok: (
    <>
      <path d="M14.5 3v11.2a3.8 3.8 0 1 1-3.8-3.8" />
      <path d="M14.5 3c.4 2.8 2.2 4.6 5 4.9" />
    </>
  ),
  facebook: <path d="M15.5 3H13a4 4 0 0 0-4 4v3H6.5v4H9v7h4v-7h2.6l.4-4H13V7.5c0-.3.2-.5.5-.5h2z" />,
  whatsapp: (
    <>
      <path d="M3.5 20.5l1.2-4.1A8.5 8.5 0 1 1 8 19.3z" />
      <path d="M9.2 8.8c.2-.4.5-.4.7-.4h.5c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.6 2.1 2.8 2.7l.6-.6c.2-.2.4-.2.6-.1l1.3.6c.3.1.4.3.4.5v.5c0 .3-.2.7-.5.9-.5.3-1.1.4-1.8.2-2.4-.7-4.3-2.6-5-5-.2-.7-.1-1.3.2-1.8z" />
    </>
  ),
}

interface SocialIconProps {
  network: SocialNetwork | 'whatsapp'
  className?: string
}

export function SocialIcon({ network, className }: SocialIconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {iconShapes[network]}
    </svg>
  )
}

import { cn } from '@/lib/utils'

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-20 text-2xl',
} as const

interface UserAvatarProps {
  name?: string | null
  url?: string | null
  size?: keyof typeof SIZES
  className?: string
}

function initials(name?: string | null) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  return (parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')
}

/** Foto de perfil circular; si no hay `url`, cae a las iniciales del nombre. */
export function UserAvatar({ name, url, size = 'md', className }: UserAvatarProps) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL arbitraria de Cloudinary
      <img
        src={url}
        alt=""
        className={cn('shrink-0 rounded-full border border-border object-cover', SIZES[size], className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-border bg-muted font-medium text-muted-foreground uppercase',
        SIZES[size],
        className
      )}
    >
      {initials(name)}
    </span>
  )
}

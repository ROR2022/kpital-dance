import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  id: string
  eyebrow?: string
  title: string
  description?: string
  align?: 'center' | 'start'
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = 'center',
}: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl space-y-4', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <p className="text-xs font-medium tracking-[0.3em] text-primary uppercase">{eyebrow}</p>
      )}
      <h2 id={id} className="font-serif text-3xl leading-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="text-base leading-relaxed text-pretty text-muted-foreground">{description}</p>
      )}
    </div>
  )
}

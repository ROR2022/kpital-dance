import { Check } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import type { ServicePackage } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

interface PackageCardProps {
  pkg: ServicePackage
  onSelect: (packageId: string) => void
}

export function PackageCard({ pkg, onSelect }: PackageCardProps) {
  const isHighlighted = pkg.highlighted === true

  return (
    <article
      className={cn(
        'flex flex-col rounded-lg border bg-card p-6 sm:p-8',
        isHighlighted ? 'border-primary shadow-xl shadow-primary/10' : 'border-border'
      )}
    >
      {isHighlighted && (
        <span className="gold-fill self-start rounded-full px-3 py-1 text-xs font-medium tracking-widest text-primary-foreground uppercase">
          Más solicitado
        </span>
      )}
      <h3 className={cn('font-serif text-2xl', isHighlighted && 'mt-4')}>{pkg.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pkg.description}</p>
      <p className="gold-text mt-6 font-serif text-3xl">{pkg.price}</p>
      <ul className="mt-6 space-y-3 text-sm">
        {pkg.features.map((feature) => (
          <li key={feature} className="flex gap-3">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Link
        href="#cotizacion"
        onClick={() => onSelect(pkg.id)}
        className={cn(
          buttonVariants({ variant: isHighlighted ? 'default' : 'outline', size: 'lg' }),
          'mt-8 w-full'
        )}
      >
        Solicitar este paquete
      </Link>
    </article>
  )
}

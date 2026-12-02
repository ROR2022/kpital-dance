import Image from 'next/image'
import Link from 'next/link'
import { StarField } from '@/components/layout/star-field'
import { buttonVariants } from '@/components/ui/button'
import type { Category, CategoryKind } from '@/lib/mock-data'

const heroActions: Record<CategoryKind, { label: string; href: string }> = {
  quote: { label: 'Solicitar cotización', href: '#cotizacion' },
  classes: { label: 'Ver horarios', href: '#horarios' },
  events: { label: 'Ver próximos eventos', href: '#eventos' },
}

interface CategoryHeroProps {
  category: Category
}

export function CategoryHero({ category }: CategoryHeroProps) {
  const action = heroActions[category.kind]

  return (
    <section
      aria-labelledby="category-title"
      className="relative isolate overflow-hidden border-b border-border"
    >
      <Image
        src={category.image}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover opacity-30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-background/30 via-background/75 to-background"
      />
      <StarField className="-z-10 opacity-50" />

      <div className="relative mx-auto flex min-h-[60svh] max-w-4xl flex-col items-center justify-center px-4 py-28 text-center sm:px-6">
        <p className="text-xs font-medium tracking-[0.3em] text-primary uppercase">Servicios</p>
        <h1
          id="category-title"
          className="mt-6 font-serif text-5xl leading-tight text-balance sm:text-7xl"
        >
          {category.title}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          {category.intro}
        </p>
        <div className="mt-10">
          <Link href={action.href} className={buttonVariants({ size: 'lg' })}>
            {action.label}
          </Link>
        </div>
      </div>
    </section>
  )
}

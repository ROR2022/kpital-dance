import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { SectionHeading } from '@/components/layout/section-heading'
import { type Category, categories } from '@/lib/mock-data'

export function CategoryGrid() {
  return (
    <section
      id="categorias"
      aria-labelledby="categorias-title"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8"
    >
      <SectionHeading
        id="categorias-title"
        eyebrow="Servicios"
        title="Cada celebración, con su propio montaje"
        description="Coreografías a la medida para tus fechas especiales y clases para bailar por gusto o por técnica."
      />
      <div className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard key={category.slug} category={category} />
        ))}
      </div>
    </section>
  )
}

function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={category.href}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-4/3 overflow-hidden">
        <Image
          src={category.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-serif text-2xl">{category.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{category.summary}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-medium text-primary">
          Ver servicio
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  )
}

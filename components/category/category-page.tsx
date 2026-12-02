import type { Category } from '@/lib/mock-data'
import { CategoryHero } from './category-hero'
import { ClassesSection } from './classes-section'
import { EventsSection } from './events-section'
import { QuoteSection } from './quote-section'

interface CategoryPageProps {
  category: Category
}

export function CategoryPage({ category }: CategoryPageProps) {
  return (
    <>
      <CategoryHero category={category} />
      {category.kind === 'quote' && (
        <QuoteSection
          includes={category.includes ?? []}
          packages={category.packages ?? []}
          isGroupQuote={category.isGroupQuote ?? false}
        />
      )}
      {category.kind === 'classes' && <ClassesSection />}
      {category.kind === 'events' && <EventsSection />}
    </>
  )
}

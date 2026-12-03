import type { Category } from '@/lib/mock-data'
import { createClient } from '@/lib/supabase/server'
import { CategoryHero } from './category-hero'
import { ClassesSection } from './classes-section'
import { EventsSection } from './events-section'
import { QuoteSection } from './quote-section'

interface CategoryPageProps {
  category: Category
}

export async function CategoryPage({ category }: CategoryPageProps) {
  let disciplines: { id: string; name: string; description: string | null }[] = []
  let schedule: {
    id: string
    weekday: number
    start_time: string
    end_time: string
    discipline_id: string | null
    venues: { name: string } | null
  }[] = []

  if (category.kind === 'classes') {
    const supabase = await createClient()
    const [disciplinesRes, scheduleRes] = await Promise.all([
      supabase
        .from('disciplines')
        .select('id, name, description')
        .eq('is_active', true)
        .order('name'),
      supabase
        .from('class_schedules')
        .select('id, weekday, start_time, end_time, discipline_id, venues(name)')
        .eq('is_active', true)
        .order('weekday')
        .order('start_time'),
    ])
    disciplines = disciplinesRes.data ?? []
    schedule = scheduleRes.data ?? []
  }

  return (
    <>
      <CategoryHero category={category} />
      {category.kind === 'quote' && (
        <QuoteSection
          includes={category.includes ?? []}
          packages={category.packages ?? []}
          isGroupQuote={category.isGroupQuote ?? false}
          category={category.slug.replace(/-/g, '_')}
        />
      )}
      {category.kind === 'classes' && <ClassesSection disciplines={disciplines} schedule={schedule} />}
      {category.kind === 'events' && <EventsSection />}
    </>
  )
}


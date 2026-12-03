import { formatPackagePrice } from '@/lib/format'
import type { Category, ServicePackage } from '@/lib/mock-data'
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

  const dbCategory = category.slug.replace(/-/g, '_')
  let packages: ServicePackage[] = category.packages ?? []

  if (category.kind === 'quote') {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('packages')
      .select('id, name, price, price_note, description, includes, highlighted')
      .eq('category', dbCategory)
      .eq('is_active', true)
      .order('sort_order')
    // Si la consulta falla se conservan los paquetes de mock-data para no dejar la página vacía.
    if (!error) {
      packages = data.map((pkg) => ({
        id: pkg.id,
        name: pkg.name,
        price: formatPackagePrice(pkg.price, pkg.price_note),
        description: pkg.description ?? '',
        features: pkg.includes ?? [],
        highlighted: pkg.highlighted,
      }))
    }
  }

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
          packages={packages}
          isGroupQuote={category.isGroupQuote ?? false}
          category={dbCategory}
        />
      )}
      {category.kind === 'classes' && <ClassesSection disciplines={disciplines} schedule={schedule} />}
      {category.kind === 'events' && <EventsSection />}
    </>
  )
}


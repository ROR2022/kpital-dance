import { createClient } from '@supabase/supabase-js'
import { categories } from '../lib/mock-data'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Carga inicial de paquetes desde lib/mock-data.ts. Solo inserta en categorías que aún no
// tienen paquetes, para no pisar precios ya editados desde /admin ni romper client_events
// que referencian paquetes existentes. Seguro de re-ejecutar.
function parsePrice(raw: string) {
  const amount = Number(raw.replace(/[^\d.]/g, ''))
  const note = raw.replace(/^[^A-Za-z]*MXN\s*/, '').trim()
  return { price: amount, price_note: note || null }
}

async function main() {
  for (const category of categories) {
    if (!category.packages?.length) continue
    const dbCategory = category.slug.replace(/-/g, '_')

    const { count, error: countError } = await supabase
      .from('packages')
      .select('id', { count: 'exact', head: true })
      .eq('category', dbCategory)
    if (countError) throw countError
    if (count) {
      console.log(`${dbCategory}: ya tiene ${count} paquetes, se omite`)
      continue
    }

    const rows = category.packages.map((pkg, index) => ({
      category: dbCategory,
      name: pkg.name,
      description: pkg.description,
      includes: pkg.features,
      highlighted: pkg.highlighted ?? false,
      sort_order: index,
      ...parsePrice(pkg.price),
    }))
    const { error } = await supabase.from('packages').insert(rows)
    if (error) throw error
    console.log(`${dbCategory}: ${rows.length} paquetes insertados`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

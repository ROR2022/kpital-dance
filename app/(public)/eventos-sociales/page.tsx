import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'
import { publicPageMetadata } from '@/lib/seo'

const category = getCategory('eventos-sociales')

export const metadata: Metadata = publicPageMetadata({
  title: category.title,
  description: category.metaDescription,
  path: '/eventos-sociales',
})

export default function EventosSocialesPage() {
  return <CategoryPage category={category} />
}

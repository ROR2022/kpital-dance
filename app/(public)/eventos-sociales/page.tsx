import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'

const category = getCategory('eventos-sociales')

export const metadata: Metadata = {
  title: category.title,
  description: category.metaDescription,
}

export default function EventosSocialesPage() {
  return <CategoryPage category={category} />
}

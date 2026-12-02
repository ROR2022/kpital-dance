import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'

const category = getCategory('clases-de-baile')

export const metadata: Metadata = {
  title: category.title,
  description: category.metaDescription,
}

export default function ClasesDeBailePage() {
  return <CategoryPage category={category} />
}

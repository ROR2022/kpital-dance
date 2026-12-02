import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'

const category = getCategory('xv-anos')

export const metadata: Metadata = {
  title: category.title,
  description: category.metaDescription,
}

export default function XvAnosPage() {
  return <CategoryPage category={category} />
}

import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'
import { publicPageMetadata } from '@/lib/seo'

const category = getCategory('graduaciones')

export const metadata: Metadata = publicPageMetadata({
  title: category.title,
  description: category.metaDescription,
  path: '/graduaciones',
})

export default function GraduacionesPage() {
  return <CategoryPage category={category} />
}

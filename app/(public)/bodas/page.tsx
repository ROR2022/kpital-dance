import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'
import { publicPageMetadata } from '@/lib/seo'

const category = getCategory('bodas')

export const metadata: Metadata = publicPageMetadata({
  title: category.title,
  description: category.metaDescription,
  path: '/bodas',
})

export default function BodasPage() {
  return <CategoryPage category={category} />
}

import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'
import { publicPageMetadata } from '@/lib/seo'

const category = getCategory('clases-de-baile')

export const metadata: Metadata = publicPageMetadata({
  title: category.title,
  description: category.metaDescription,
  path: '/clases-de-baile',
})

export default function ClasesDeBailePage() {
  return <CategoryPage category={category} />
}

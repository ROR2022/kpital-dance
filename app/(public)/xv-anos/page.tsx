import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category/category-page'
import { getCategory } from '@/lib/mock-data'
import { publicPageMetadata } from '@/lib/seo'

const category = getCategory('xv-anos')

export const metadata: Metadata = publicPageMetadata({
  title: category.title,
  description: category.metaDescription,
  path: '/xv-anos',
})

export default function XvAnosPage() {
  return <CategoryPage category={category} />
}

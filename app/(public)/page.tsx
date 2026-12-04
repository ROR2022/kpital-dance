import type { Metadata } from 'next'
import { CategoryGrid } from '@/components/home/category-grid'
import { Hero } from '@/components/home/hero'
import { QuoteHighlight } from '@/components/home/quote-highlight'
import { Testimonials } from '@/components/home/testimonials'
import { publicPageMetadata } from '@/lib/seo'

export const metadata: Metadata = publicPageMetadata({
  description:
    'Coreografías para XV años, bodas, graduaciones y eventos, además de clases de salsa, bachata, ritmos latinos y vals.',
  path: '/',
})

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <QuoteHighlight />
      <Testimonials />
    </>
  )
}

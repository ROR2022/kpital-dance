import { CategoryGrid } from '@/components/home/category-grid'
import { Hero } from '@/components/home/hero'
import { QuoteHighlight } from '@/components/home/quote-highlight'
import { Testimonials } from '@/components/home/testimonials'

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

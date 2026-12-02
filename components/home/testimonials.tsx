import { SectionHeading } from '@/components/layout/section-heading'
import { testimonials } from '@/lib/mock-data'

export function Testimonials() {
  return (
    <section aria-labelledby="testimonios-title" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <SectionHeading
        id="testimonios-title"
        eyebrow="Testimonios"
        title="Historias que siguen en la pista"
      />
      <ul className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {testimonials.map((testimonial) => (
          <li key={testimonial.id}>
            <figure className="flex h-full flex-col gap-6 rounded-lg border border-border bg-card p-6">
              <blockquote className="flex-1 text-sm leading-relaxed text-pretty text-foreground">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-full border border-primary font-serif text-sm text-primary"
                >
                  {testimonial.initials}
                </span>
                <span className="text-sm">
                  <span className="block font-medium text-foreground">{testimonial.name}</span>
                  <span className="block text-muted-foreground">{testimonial.context}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

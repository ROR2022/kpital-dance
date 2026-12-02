export function QuoteHighlight() {
  return (
    <section aria-label="Nuestra filosofía" className="border-y border-border bg-card">
      <figure className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <blockquote className="font-serif text-3xl leading-snug text-balance sm:text-4xl">
          “Cada movimiento tiene un propósito. Cada presentación, un momento que vale la pena
          recordar.”
        </blockquote>
        <figcaption className="mt-8 text-xs font-medium tracking-[0.3em] text-primary uppercase">
          Nuestra filosofía
        </figcaption>
      </figure>
    </section>
  )
}

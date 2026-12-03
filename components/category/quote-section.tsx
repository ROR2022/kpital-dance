'use client'

import { Check } from 'lucide-react'
import { useState } from 'react'
import { SectionHeading } from '@/components/layout/section-heading'
import { type ServicePackage, UNDECIDED_PACKAGE_ID } from '@/lib/mock-data'
import { PackageCard } from './package-card'
import { QuoteRequestForm } from './quote-request-form'

interface QuoteSectionProps {
  includes: string[]
  packages: ServicePackage[]
  isGroupQuote: boolean
  category: string
}

export function QuoteSection({ includes, packages, isGroupQuote, category }: QuoteSectionProps) {
  const [selectedPackageId, setSelectedPackageId] = useState(UNDECIDED_PACKAGE_ID)

  return (
    <>
      <section aria-labelledby="incluye-title" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading
          id="incluye-title"
          eyebrow="Qué incluye"
          title="Acompañamiento completo de principio a fin"
        />
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {includes.map((item) => (
            <li
              key={item}
              className="flex gap-3 rounded-lg border border-border p-5 text-sm leading-relaxed"
            >
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {packages.length > 0 && (
        <section
          id="paquetes"
          aria-labelledby="paquetes-title"
          className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-24 sm:px-6 lg:px-8"
        >
          <SectionHeading
            id="paquetes-title"
            eyebrow="Paquetes"
            title={isGroupQuote ? 'Elige el paquete para tu grupo' : 'Elige el paquete para tu evento'}
            description="Precios de referencia. Ajustamos cada montaje según tu música, espacio y fecha."
          />
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} onSelect={setSelectedPackageId} />
            ))}
          </div>
        </section>
      )}

      <section
        id="cotizacion"
        aria-labelledby="cotizacion-title"
        className="scroll-mt-20 border-t border-border bg-card"
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
          <SectionHeading
            id="cotizacion-title"
            align="start"
            eyebrow="Cotización"
            title="Cuéntanos sobre tu evento"
            description="Respondemos por WhatsApp en menos de 24 horas con una propuesta personalizada, sin compromiso."
          />
          <QuoteRequestForm
            packages={packages}
            selectedPackageId={selectedPackageId}
            onPackageChange={setSelectedPackageId}
            isGroupQuote={isGroupQuote}
            category={category}
          />
        </div>
      </section>
    </>
  )
}

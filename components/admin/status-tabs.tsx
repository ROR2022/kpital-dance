import Link from 'next/link'
import { cn } from '@/lib/utils'

interface StatusTabsProps {
  basePath: string
  current: string
  tabs: { value: string; label: string; count?: number }[]
}

/** Filtro por estado vía ?estado=… (funciona sin JS y se puede compartir/guardar la URL). */
export function StatusTabs({ basePath, current, tabs }: StatusTabsProps) {
  return (
    <nav aria-label="Filtrar por estado" className="mb-6 flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const isActive = tab.value === current
        return (
          <Link
            key={tab.value}
            href={tab.value === 'todos' ? basePath : `${basePath}?estado=${tab.value}`}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors',
              isActive
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
            {tab.count !== undefined && <span className="ml-1.5 opacity-70">{tab.count}</span>}
          </Link>
        )
      })}
    </nav>
  )
}

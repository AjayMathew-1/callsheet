import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface SectionHeaderProps {
  icon?: LucideIcon
  title: string
  /** Optional item count shown next to the title. */
  count?: number
  action?: ReactNode
}

export function SectionHeader({ icon: Icon, title, count, action }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-primary-text">
        {Icon && <Icon aria-hidden="true" size={20} className="shrink-0 text-accent" />}
        <span>{title}</span>
        {count !== undefined && (
          <span className="text-base font-normal text-secondary-text">({count})</span>
        )}
      </h2>
      {action}
    </div>
  )
}

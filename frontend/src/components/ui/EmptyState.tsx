import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-lg border border-dashed border-border px-4 py-6 text-center sm:gap-3 sm:py-8">
      <Icon aria-hidden="true" size={26} className="text-accent" />
      <div>
        <p className="text-sm font-semibold text-primary-text sm:text-base">{title}</p>
        <p className="mt-1 text-xs text-secondary-text sm:text-sm">{description}</p>
      </div>
      {action}
    </div>
  )
}

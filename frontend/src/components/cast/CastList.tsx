import type { CastMember } from '../../types/callSheet'
import { CastRow } from './CastRow'

interface CastListProps {
  /** Already in chronological order. */
  cast: readonly CastMember[]
  onEdit: (member: CastMember) => void
  onDelete: (member: CastMember) => void
}

export function CastList({ cast, onEdit, onDelete }: CastListProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/80 bg-background/40 sm:rounded-lg sm:bg-transparent">
      <div
        aria-hidden="true"
        className="hidden bg-[#1e1b12] px-3 py-2 text-[0.68rem] font-bold uppercase tracking-wider text-accent sm:grid sm:grid-cols-[1.75rem_minmax(0,1.15fr)_minmax(0,0.9fr)_auto_5.5rem] sm:items-center sm:gap-3 lg:grid-cols-[1.75rem_minmax(0,1.15fr)_minmax(0,0.9fr)_auto_4.75rem]"
      >
        <span>#</span>
        <span>Cast</span>
        <span>Character</span>
        <span>Call Time</span>
        <span className="text-right">Actions</span>
      </div>
      <ul className="divide-y divide-border/70">
        {cast.map((member, index) => (
          <CastRow
            key={member.id}
            index={index}
            member={member}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </div>
  )
}

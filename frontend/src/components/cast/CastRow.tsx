import { memo } from 'react'
import { Clock, Pencil, Trash2 } from 'lucide-react'
import type { CastMember } from '../../types/callSheet'
import { formatTime } from '../../utils/timeUtils'
import { Button } from '../ui/Button'
import { SampleBadge } from '../ui/SampleBadge'

interface CastRowProps {
  index: number
  member: CastMember
  onEdit: (member: CastMember) => void
  onDelete: (member: CastMember) => void
}

/**
 * Mobile (< 640px): stacked cast card — [# + Actor Name + 44px Edit/Delete] on Row 1,
 * [Character + Call Time badge] cleanly laid out below on Row 2.
 * Tablet/Desktop (>= 640px): single 5-column aligned row.
 */
function CastRowComponent({ index, member, onEdit, onDelete }: CastRowProps) {
  return (
    <li className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 p-3 text-sm sm:grid-cols-[1.75rem_minmax(0,1.15fr)_minmax(0,0.9fr)_auto_5.5rem] sm:gap-3 sm:px-3 sm:py-2.5 lg:grid-cols-[1.75rem_minmax(0,1.15fr)_minmax(0,0.9fr)_auto_4.75rem]">
      <span className="row-start-1 flex h-6 w-6 items-center justify-center rounded-full bg-surface-raised text-xs font-semibold tabular-nums text-secondary-text sm:h-auto sm:w-auto sm:justify-start sm:rounded-none sm:bg-transparent sm:text-sm sm:font-medium">
        {index + 1}
      </span>

      <div className="row-start-1 min-w-0">
        <span className="break-words text-[0.9375rem] font-semibold leading-snug text-primary-text [overflow-wrap:anywhere] sm:text-sm">
          {member.name}
        </span>
        {member.isSample && (
          <span className="ml-1.5 inline-block align-middle">
            <SampleBadge />
          </span>
        )}
      </div>

      <span className="col-start-2 row-start-2 min-w-0 break-words text-xs text-secondary-text [overflow-wrap:anywhere] sm:col-start-auto sm:row-start-1 sm:text-sm">
        {member.character}
      </span>

      <span className="col-start-3 row-start-2 inline-flex items-center gap-1.5 justify-self-end whitespace-nowrap rounded-md bg-surface-raised px-2.5 py-1 text-xs font-medium tabular-nums text-primary-text sm:col-start-auto sm:row-start-1 sm:justify-self-auto sm:bg-transparent sm:p-0 sm:text-sm sm:font-normal sm:text-secondary-text">
        <Clock aria-hidden="true" size={13} className="shrink-0 text-accent sm:text-secondary-text/80" />
        {formatTime(member.callTime)}
      </span>

      <div className="col-start-3 row-start-1 flex shrink-0 items-center justify-end gap-0.5 justify-self-end sm:col-start-auto">
        <Button
          variant="ghost"
          size="iconSm"
          aria-label={`Edit ${member.name}`}
          onClick={() => onEdit(member)}
        >
          <Pencil aria-hidden="true" size={16} />
        </Button>
        <Button
          variant="dangerGhost"
          size="iconSm"
          aria-label={`Delete ${member.name}`}
          onClick={() => onDelete(member)}
        >
          <Trash2 aria-hidden="true" size={16} />
        </Button>
      </div>
    </li>
  )
}

export const CastRow = memo(CastRowComponent)

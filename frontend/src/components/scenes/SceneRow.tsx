import { memo } from 'react'
import { Clock, Pencil, Trash2 } from 'lucide-react'
import type { Scene } from '../../types/callSheet'
import { formatSceneNumber, formatTime } from '../../utils/timeUtils'
import { Button } from '../ui/Button'
import { SampleBadge } from '../ui/SampleBadge'

interface SceneRowProps {
  scene: Scene
  onEdit: (scene: Scene) => void
  onDelete: (scene: Scene) => void
}

/**
 * Mobile (< 640px): two-row card — [Scene # badge + Shooting Time + 44px Actions] on top,
 * full-width wrapping description below.
 * Tablet/Desktop (>= 640px): single 4-column aligned row.
 */
function SceneRowComponent({ scene, onEdit, onDelete }: SceneRowProps) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2 p-3 text-sm sm:grid-cols-[2.75rem_minmax(0,1fr)_auto_5.5rem] sm:gap-3 sm:px-3 sm:py-2.5 lg:grid-cols-[2.75rem_minmax(0,1fr)_auto_4.75rem]">
      <span className="inline-flex min-w-9 items-center justify-center rounded-md border border-accent/30 bg-accent/10 px-2 py-1 text-xs font-bold tabular-nums text-accent sm:min-w-0 sm:justify-start sm:border-0 sm:bg-transparent sm:p-0 sm:text-sm sm:font-semibold sm:text-primary-text">
        {formatSceneNumber(scene.sceneNumber)}
      </span>

      <div className="col-span-3 row-start-2 min-w-0 sm:col-span-1 sm:row-start-1">
        <span className="break-words text-[0.9375rem] leading-snug text-primary-text [overflow-wrap:anywhere] sm:text-sm sm:text-primary-text/95">
          {scene.description}
        </span>
        {scene.isSample && (
          <span className="ml-2 inline-block align-middle">
            <SampleBadge />
          </span>
        )}
      </div>

      <span className="row-start-1 inline-flex items-center gap-1.5 justify-self-start whitespace-nowrap rounded-md bg-surface-raised px-2.5 py-1 text-xs font-medium tabular-nums text-secondary-text sm:bg-transparent sm:p-0 sm:text-sm sm:font-normal">
        <Clock aria-hidden="true" size={14} className="shrink-0 text-accent/80 sm:text-secondary-text/80" />
        {formatTime(scene.shootingTime)}
      </span>

      <div className="row-start-1 flex shrink-0 items-center justify-end gap-0.5 justify-self-end">
        <Button
          variant="ghost"
          size="iconSm"
          aria-label={`Edit scene ${scene.sceneNumber}`}
          onClick={() => onEdit(scene)}
        >
          <Pencil aria-hidden="true" size={16} />
        </Button>
        <Button
          variant="dangerGhost"
          size="iconSm"
          aria-label={`Delete scene ${scene.sceneNumber}`}
          onClick={() => onDelete(scene)}
        >
          <Trash2 aria-hidden="true" size={16} />
        </Button>
      </div>
    </li>
  )
}

export const SceneRow = memo(SceneRowComponent)

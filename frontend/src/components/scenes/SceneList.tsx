import type { Scene } from '../../types/callSheet'
import { SceneRow } from './SceneRow'

interface SceneListProps {
  /** Already in chronological order. */
  scenes: readonly Scene[]
  onEdit: (scene: Scene) => void
  onDelete: (scene: Scene) => void
}

export function SceneList({ scenes, onEdit, onDelete }: SceneListProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/80 bg-background/40 sm:rounded-lg sm:bg-transparent">
      <div
        aria-hidden="true"
        className="hidden bg-[#1e1b12] px-3 py-2 text-[0.68rem] font-bold uppercase tracking-wider text-accent sm:grid sm:grid-cols-[2.75rem_minmax(0,1fr)_auto_5.5rem] sm:items-center sm:gap-3 lg:grid-cols-[2.75rem_minmax(0,1fr)_auto_4.75rem]"
      >
        <span>#</span>
        <span>Description</span>
        <span>Shooting Time</span>
        <span className="text-right">Actions</span>
      </div>
      <ul className="divide-y divide-border/70">
        {scenes.map((scene) => (
          <SceneRow key={scene.id} scene={scene} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    </div>
  )
}

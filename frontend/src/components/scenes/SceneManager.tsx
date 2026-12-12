import { memo, useCallback, useState } from 'react'
import { Clapperboard, Plus } from 'lucide-react'
import type { Scene, SceneInput } from '../../types/callSheet'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Modal } from '../ui/Modal'
import { SectionHeader } from '../ui/SectionHeader'
import { SceneForm } from './SceneForm'
import { SceneList } from './SceneList'

interface SceneManagerProps {
  /** Already in chronological order. */
  scenes: readonly Scene[]
  onAdd: (input: SceneInput) => void
  onUpdate: (id: string, input: SceneInput) => void
  onDelete: (id: string) => void
}

/** Which dialog is showing. A discriminated union makes impossible states unrepresentable. */
type DialogState = { mode: 'closed' } | { mode: 'add' } | { mode: 'edit'; scene: Scene }

function SceneManagerComponent({ scenes, onAdd, onUpdate, onDelete }: SceneManagerProps) {
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' })
  const [sceneToDelete, setSceneToDelete] = useState<Scene | null>(null)

  const closeDialog = useCallback(() => setDialog({ mode: 'closed' }), [])
  const openEdit = useCallback((scene: Scene) => setDialog({ mode: 'edit', scene }), [])
  const askDelete = useCallback((scene: Scene) => setSceneToDelete(scene), [])

  const handleSubmit = (input: SceneInput) => {
    if (dialog.mode === 'edit') onUpdate(dialog.scene.id, input)
    else if (dialog.mode === 'add') onAdd(input)
    closeDialog()
  }

  const confirmDelete = () => {
    if (sceneToDelete) onDelete(sceneToDelete.id)
    setSceneToDelete(null)
  }

  const openAdd = () => setDialog({ mode: 'add' })

  return (
    <section className="card" aria-label="Scenes">
      <SectionHeader
        icon={Clapperboard}
        title="Scenes"
        count={scenes.length}
        action={
          <Button variant="primary" size="sm" onClick={openAdd}>
            <Plus aria-hidden="true" size={15} strokeWidth={2.5} />
            Add Scene
          </Button>
        }
      />

      {scenes.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title="No scenes yet"
          description="Add the scenes you plan to shoot today."
        />
      ) : (
        <SceneList scenes={scenes} onEdit={openEdit} onDelete={askDelete} />
      )}

      <Modal
        open={dialog.mode !== 'closed'}
        title={dialog.mode === 'edit' ? 'Edit scene' : 'Add scene'}
        onClose={closeDialog}
      >
        <SceneForm
          scene={dialog.mode === 'edit' ? dialog.scene : undefined}
          scenes={scenes}
          onSubmit={handleSubmit}
          onCancel={closeDialog}
        />
      </Modal>

      <ConfirmDialog
        open={sceneToDelete !== null}
        title="Delete scene?"
        message={
          sceneToDelete
            ? `Scene ${sceneToDelete.sceneNumber} — "${sceneToDelete.description}" will be removed from the call sheet.`
            : ''
        }
        confirmLabel="Delete scene"
        onConfirm={confirmDelete}
        onCancel={() => setSceneToDelete(null)}
      />
    </section>
  )
}

export const SceneManager = memo(SceneManagerComponent)

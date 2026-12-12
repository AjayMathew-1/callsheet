import { memo, useCallback, useState } from 'react'
import { Plus, Users } from 'lucide-react'
import type { CastInput, CastMember } from '../../types/callSheet'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Modal } from '../ui/Modal'
import { SectionHeader } from '../ui/SectionHeader'
import { CastForm } from './CastForm'
import { CastList } from './CastList'

interface CastManagerProps {
  /** Already in chronological order. */
  cast: readonly CastMember[]
  onAdd: (input: CastInput) => void
  onUpdate: (id: string, input: CastInput) => void
  onDelete: (id: string) => void
}

/** Which dialog is showing. A discriminated union makes impossible states unrepresentable. */
type DialogState = { mode: 'closed' } | { mode: 'add' } | { mode: 'edit'; member: CastMember }

function CastManagerComponent({ cast, onAdd, onUpdate, onDelete }: CastManagerProps) {
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' })
  const [memberToDelete, setMemberToDelete] = useState<CastMember | null>(null)

  const closeDialog = useCallback(() => setDialog({ mode: 'closed' }), [])
  const openEdit = useCallback((member: CastMember) => setDialog({ mode: 'edit', member }), [])
  const askDelete = useCallback((member: CastMember) => setMemberToDelete(member), [])

  const handleSubmit = (input: CastInput) => {
    if (dialog.mode === 'edit') onUpdate(dialog.member.id, input)
    else if (dialog.mode === 'add') onAdd(input)
    closeDialog()
  }

  const confirmDelete = () => {
    if (memberToDelete) onDelete(memberToDelete.id)
    setMemberToDelete(null)
  }

  const openAdd = () => setDialog({ mode: 'add' })

  return (
    <section className="card" aria-label="Cast">
      <SectionHeader
        icon={Users}
        title="Cast"
        count={cast.length}
        action={
          <Button variant="primary" size="sm" onClick={openAdd}>
            <Plus aria-hidden="true" size={15} strokeWidth={2.5} />
            Add Cast
          </Button>
        }
      />

      {cast.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No cast members yet"
          description="Add the actors and the time each one is called."
        />
      ) : (
        <CastList cast={cast} onEdit={openEdit} onDelete={askDelete} />
      )}

      <Modal
        open={dialog.mode !== 'closed'}
        title={dialog.mode === 'edit' ? 'Edit cast member' : 'Add cast member'}
        onClose={closeDialog}
      >
        <CastForm
          member={dialog.mode === 'edit' ? dialog.member : undefined}
          cast={cast}
          onSubmit={handleSubmit}
          onCancel={closeDialog}
        />
      </Modal>

      <ConfirmDialog
        open={memberToDelete !== null}
        title="Remove cast member?"
        message={
          memberToDelete
            ? `${memberToDelete.name} (${memberToDelete.character}) will be removed from the call sheet.`
            : ''
        }
        confirmLabel="Remove"
        onConfirm={confirmDelete}
        onCancel={() => setMemberToDelete(null)}
      />
    </section>
  )
}

export const CastManager = memo(CastManagerComponent)

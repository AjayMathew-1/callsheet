import { Layers, RotateCcw, Trash2 } from 'lucide-react'
import type { CallSheet } from '../../types/callSheet'
import { formatLongDate, formatTimestamp } from '../../utils/dateUtils'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { Modal } from '../ui/Modal'

interface HistoryModalProps {
  open: boolean
  history: readonly CallSheet[]
  onRestore: (sheet: CallSheet) => void
  onDelete: (id: string) => void
  onClose: () => void
}

export function HistoryModal({
  open,
  history,
  onRestore,
  onDelete,
  onClose,
}: HistoryModalProps) {
  return (
    <Modal open={open} title="Saved Call Sheets" onClose={onClose}>
      {history.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No archived sheets yet"
          description='Click "+ New Sheet" in the header whenever you finish a day to archive that sheet here and start a fresh one.'
        />
      ) : (
        <ul className="flex max-h-96 flex-col gap-2.5 overflow-y-auto pr-1">
          {history.map((sheet) => {
            const title =
              formatLongDate(sheet.shootDetails.date) || 'Undated call sheet'
            const subtitle = sheet.shootDetails.location.trim() || 'No location set'
            const savedAt = formatTimestamp(sheet.updatedAt)

            return (
              <li
                key={sheet.id}
                className="flex flex-col gap-2.5 rounded-lg border border-border bg-background p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
              >
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-primary-text">{title}</p>
                  <p className="mt-0.5 break-words text-xs text-secondary-text">
                    {subtitle} · {sheet.scenes.length} scenes · {sheet.cast.length} cast
                  </p>
                  {savedAt && (
                    <p className="mt-0.5 text-[0.7rem] text-secondary-text/70">
                      Updated {savedAt}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center justify-end gap-1.5">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1 sm:flex-initial"
                    onClick={() => {
                      onRestore(sheet)
                      onClose()
                    }}
                  >
                    <RotateCcw aria-hidden="true" size={14} />
                    Open
                  </Button>
                  <Button
                    variant="dangerGhost"
                    size="iconSm"
                    aria-label={`Delete archived sheet ${title}`}
                    onClick={() => onDelete(sheet.id)}
                  >
                    <Trash2 aria-hidden="true" size={15} />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Modal>
  )
}

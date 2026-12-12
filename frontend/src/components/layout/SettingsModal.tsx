import { useState, type FormEvent } from 'react'
import { FlaskConical } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'

export const DEFAULT_SHOOT_DAY_LABEL = 'SHOOT DAY 01'
export const DEFAULT_PRODUCTION_NOTE =
  'All times are local to the shoot location. Crew call is 30 minutes before individual call time.'

interface SettingsModalProps {
  open: boolean
  shootDayLabel?: string
  productionNote?: string
  onSave: (settings: { shootDayLabel?: string; productionNote?: string }) => void
  onLoadSample: () => void
  onClose: () => void
}

export function SettingsModal({
  open,
  shootDayLabel,
  productionNote,
  onSave,
  onLoadSample,
  onClose,
}: SettingsModalProps) {
  const [label, setLabel] = useState(shootDayLabel ?? DEFAULT_SHOOT_DAY_LABEL)
  const [note, setNote] = useState(productionNote ?? DEFAULT_PRODUCTION_NOTE)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({
      shootDayLabel: label.trim() === DEFAULT_SHOOT_DAY_LABEL ? undefined : label.trim(),
      productionNote: note.trim() === DEFAULT_PRODUCTION_NOTE ? undefined : note.trim(),
    })
    onClose()
  }

  return (
    <Modal open={open} title="Call Sheet Settings" onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Input
          label="Shoot Day Ribbon Label"
          maxLength={30}
          placeholder={DEFAULT_SHOOT_DAY_LABEL}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <Input
          label="Footer Production Note"
          maxLength={220}
          placeholder={DEFAULT_PRODUCTION_NOTE}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="rounded-lg border border-border bg-background p-3">
          <p className="text-xs text-secondary-text">
            Need demo data to preview a full shoot day?
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => {
              onLoadSample()
              onClose()
            }}
          >
            <FlaskConical aria-hidden="true" size={14} />
            Load sample call sheet
          </Button>
        </div>

        <div className="mt-2 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button onClick={onClose} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" variant="primary" className="w-full sm:w-auto">
            Save settings
          </Button>
        </div>
      </form>
    </Modal>
  )
}

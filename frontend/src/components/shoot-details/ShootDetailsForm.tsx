import { memo, useState } from 'react'
import { CalendarDays, Clock, MapPin } from 'lucide-react'
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid'
import type { ShootDetails } from '../../types/callSheet'
import { getTodayDateString, isPastDate } from '../../utils/dateUtils'
import { normalizeText, validateShootDetails } from '../../utils/validation'
import { Input } from '../ui/Input'
import { SectionHeader } from '../ui/SectionHeader'

interface ShootDetailsFormProps {
  details: ShootDetails
  /** Incremented when the user taps "Save Call Sheet" to reveal & focus any missing fields. */
  validateAttempts?: number
  onChange: (patch: Partial<ShootDetails>) => void
}

type TouchedFields = Partial<Record<keyof ShootDetails, boolean>>

/**
 * Edits write straight to the call sheet (so the preview updates as you type);
 * there is no local copy of the values.
 * Stacks vertically on small/standard phones (< 560px) so native date and time
 * pickers never clip, switching to two columns only when ample width exists.
 */
function ShootDetailsFormComponent({
  details,
  validateAttempts = 0,
  onChange,
}: ShootDetailsFormProps) {
  const [touched, setTouched] = useState<TouchedFields>({})
  const formRef = useFocusFirstInvalid(validateAttempts)
  const today = getTodayDateString()
  const errors = validateShootDetails(details, today)

  const markTouched = (field: keyof ShootDetails) => () =>
    setTouched((current) => ({ ...current, [field]: true }))
  const hasCompletePastYear = !details.date.startsWith('0') && isPastDate(details.date, today)
  const showAllErrors = validateAttempts > 0
  const errorFor = (field: keyof ShootDetails) =>
    showAllErrors || touched[field] || (field === 'date' && hasCompletePastYear)
      ? errors[field]
      : undefined

  return (
    <section className="card" aria-label="Shoot day details">
      <SectionHeader icon={CalendarDays} title="Shoot Day Details" />
      <form
        ref={formRef}
        className="grid grid-cols-1 gap-3.5 min-[560px]:grid-cols-2 sm:gap-4"
        noValidate
        onSubmit={(e) => e.preventDefault()}
      >
        <Input
          label="Shoot Date"
          type="date"
          min={today}
          icon={CalendarDays}
          required
          value={details.date}
          error={errorFor('date')}
          onChange={(e) => onChange({ date: e.target.value })}
          onBlur={markTouched('date')}
        />
        <Input
          label="General Call Time"
          type="time"
          step={60}
          icon={Clock}
          required
          value={details.generalCallTime}
          error={errorFor('generalCallTime')}
          onChange={(e) => onChange({ generalCallTime: e.target.value })}
          onBlur={markTouched('generalCallTime')}
        />
        <div className="min-[560px]:col-span-2">
          <Input
            label="Shoot Location"
            type="text"
            icon={MapPin}
            required
            maxLength={120}
            placeholder="e.g. Bangalore Film City"
            value={details.location}
            error={errorFor('location')}
            onChange={(e) => onChange({ location: e.target.value })}
            onBlur={() => {
              markTouched('location')()
              const cleaned = normalizeText(details.location)
              if (cleaned !== details.location) onChange({ location: cleaned })
            }}
          />
        </div>
      </form>
    </section>
  )
}

export const ShootDetailsForm = memo(ShootDetailsFormComponent)

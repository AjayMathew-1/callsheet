import { useState, type FormEvent } from 'react'
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid'
import type { CastInput, CastMember, FieldErrors } from '../../types/callSheet'
import { hasErrors, normalizeCastInput, validateCast } from '../../utils/validation'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

interface CastFormProps {
  /** Present when editing, absent when adding. */
  member?: CastMember
  /** All cast on the sheet — used to reject the same actor listed twice for one character. */
  cast: readonly CastMember[]
  onSubmit: (input: CastInput) => void
  onCancel: () => void
}

export function CastForm({ member, cast, onSubmit, onCancel }: CastFormProps) {
  const [values, setValues] = useState<CastInput>({
    name: member?.name ?? '',
    character: member?.character ?? '',
    callTime: member?.callTime ?? '',
  })
  const [attempts, setAttempts] = useState(0)
  const formRef = useFocusFirstInvalid(attempts)

  // Errors are derived, not stored: after the first submit they update as the user types.
  const errors: FieldErrors<CastInput> =
    attempts > 0 ? validateCast(values, cast, member?.id) : {}

  const setField = (field: keyof CastInput, value: string) =>
    setValues((current) => ({ ...current, [field]: value }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAttempts((count) => count + 1)
    if (hasErrors(validateCast(values, cast, member?.id))) return

    onSubmit(normalizeCastInput(values))
  }

  return (
    <form ref={formRef} className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <Input
        label="Actor name"
        required
        maxLength={60}
        placeholder="e.g. Ajay Mathew"
        value={values.name}
        error={errors.name}
        onChange={(e) => setField('name', e.target.value)}
      />
      <Input
        label="Character"
        required
        maxLength={60}
        placeholder="e.g. Hero"
        value={values.character}
        error={errors.character}
        onChange={(e) => setField('character', e.target.value)}
      />
      <Input
        label="Call time"
        type="time"
        step={60}
        required
        value={values.callTime}
        error={errors.callTime}
        onChange={(e) => setField('callTime', e.target.value)}
      />
      <div className="mt-2 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
        <Button onClick={onCancel} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button type="submit" variant="primary" className="w-full sm:w-auto">
          {member ? 'Save changes' : 'Add cast member'}
        </Button>
      </div>
    </form>
  )
}

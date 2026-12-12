import { useState, type FormEvent } from 'react'
import { useFocusFirstInvalid } from '../../hooks/useFocusFirstInvalid'
import type { FieldErrors, Scene, SceneInput } from '../../types/callSheet'
import { hasErrors, normalizeSceneInput, validateScene } from '../../utils/validation'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

interface SceneFormProps {
  /** Present when editing, absent when adding. */
  scene?: Scene
  /** All scenes on the sheet — used to reject duplicate scene numbers. */
  scenes: readonly Scene[]
  onSubmit: (input: SceneInput) => void
  onCancel: () => void
}

export function SceneForm({ scene, scenes, onSubmit, onCancel }: SceneFormProps) {
  const [values, setValues] = useState<SceneInput>({
    sceneNumber: scene?.sceneNumber ?? '',
    description: scene?.description ?? '',
    shootingTime: scene?.shootingTime ?? '',
  })
  const [attempts, setAttempts] = useState(0)
  const formRef = useFocusFirstInvalid(attempts)

  // Errors are derived, not stored: after the first submit they update as the user types.
  const errors: FieldErrors<SceneInput> =
    attempts > 0 ? validateScene(values, scenes, scene?.id) : {}

  const setField = (field: keyof SceneInput, value: string) =>
    setValues((current) => ({ ...current, [field]: value }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAttempts((count) => count + 1)
    if (hasErrors(validateScene(values, scenes, scene?.id))) return

    onSubmit(normalizeSceneInput(values))
  }

  return (
    <form ref={formRef} className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <Input
        label="Scene number"
        required
        maxLength={10}
        placeholder="e.g. 5 or 5A"
        value={values.sceneNumber}
        error={errors.sceneNumber}
        onChange={(e) => setField('sceneNumber', e.target.value)}
      />
      <Input
        label="Description"
        required
        maxLength={120}
        placeholder="e.g. Hero introduction"
        value={values.description}
        error={errors.description}
        onChange={(e) => setField('description', e.target.value)}
      />
      <Input
        label="Shooting time"
        type="time"
        step={60}
        required
        value={values.shootingTime}
        error={errors.shootingTime}
        onChange={(e) => setField('shootingTime', e.target.value)}
      />
      <div className="mt-2 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
        <Button onClick={onCancel} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button type="submit" variant="primary" className="w-full sm:w-auto">
          {scene ? 'Save changes' : 'Add scene'}
        </Button>
      </div>
    </form>
  )
}

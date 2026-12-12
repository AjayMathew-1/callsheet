import type {
  CastInput,
  CastMember,
  FieldErrors,
  Scene,
  SceneInput,
  ShootDetails,
} from '../types/callSheet'
import { getTodayDateString, isPastDate, isValidDate } from './dateUtils'
import { isValidTime } from './timeUtils'

const MAX_LENGTH = {
  location: 120,
  sceneNumber: 10,
  description: 120,
  name: 60,
  character: 60,
} as const

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0
}

/** Trims and collapses runs of whitespace: "  Hero   intro " -> "Hero intro". */
export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

/** The exact values that get stored — used by forms after validation passes. */
export function normalizeSceneInput(input: SceneInput): SceneInput {
  return {
    sceneNumber: normalizeText(input.sceneNumber),
    description: normalizeText(input.description),
    shootingTime: input.shootingTime,
  }
}

export function normalizeCastInput(input: CastInput): CastInput {
  return {
    name: normalizeText(input.name),
    character: normalizeText(input.character),
    callTime: input.callTime,
  }
}

function checkText(value: string, label: string, max: number): string | undefined {
  const normalized = normalizeText(value)
  if (!normalized) return `${label} is required.`
  if (normalized.length > max) return `${label} must be ${max} characters or fewer.`
  return undefined
}

function checkTime(value: string, label: string): string | undefined {
  if (!value) return `${label} is required.`
  if (!isValidTime(value)) return `Enter a valid ${label.toLowerCase()}.`
  return undefined
}

/** Builds an errors object containing only the fields that actually failed. */
function collect<T>(checks: Array<[keyof T, string | undefined]>): FieldErrors<T> {
  const errors: FieldErrors<T> = {}
  for (const [field, message] of checks) {
    if (message) errors[field] = message
  }
  return errors
}

export function validateShootDetails(
  details: ShootDetails,
  today: string = getTodayDateString(),
): FieldErrors<ShootDetails> {
  let dateError: string | undefined
  if (!details.date) dateError = 'Shoot date is required.'
  else if (!isValidDate(details.date)) dateError = 'Enter a valid shoot date.'
  else if (isPastDate(details.date, today)) dateError = 'Shoot date cannot be in the past.'

  return collect<ShootDetails>([
    ['date', dateError],
    ['location', checkText(details.location, 'Shoot location', MAX_LENGTH.location)],
    ['generalCallTime', checkTime(details.generalCallTime, 'General call time')],
  ])
}

/**
 * Case-insensitive, whitespace-insensitive, leading-zero-insensitive key:
 * " 5a " and "5A" match, and "01" and "1" match so two scenes never both display as "01".
 */
const sceneKey = (value: string): string =>
  normalizeText(value).toLowerCase().replace(/^0+(\d)/, '$1')

/**
 * @param existing  every scene currently on the sheet
 * @param editingId id of the scene being edited, so it doesn't clash with itself
 */
export function validateScene(
  input: SceneInput,
  existing: readonly Scene[],
  editingId?: string,
): FieldErrors<SceneInput> {
  let numberError = checkText(input.sceneNumber, 'Scene number', MAX_LENGTH.sceneNumber)
  if (!numberError) {
    const wanted = sceneKey(input.sceneNumber)
    const isDuplicate = existing.some(
      (scene) => scene.id !== editingId && sceneKey(scene.sceneNumber) === wanted,
    )
    if (isDuplicate) numberError = `Scene ${normalizeText(input.sceneNumber)} already exists.`
  }

  return collect<SceneInput>([
    ['sceneNumber', numberError],
    ['description', checkText(input.description, 'Description', MAX_LENGTH.description)],
    ['shootingTime', checkTime(input.shootingTime, 'Shooting time')],
  ])
}

const castKey = (name: string, character: string): string =>
  `${normalizeText(name).toLowerCase()}|${normalizeText(character).toLowerCase()}`

/**
 * Rejects the same actor listed twice for the same character. The same actor in
 * two different roles, or two actors with one name, remain allowed.
 *
 * @param existing  every cast member currently on the sheet
 * @param editingId id of the member being edited, so it doesn't clash with itself
 */
export function validateCast(
  input: CastInput,
  existing: readonly CastMember[],
  editingId?: string,
): FieldErrors<CastInput> {
  let nameError = checkText(input.name, 'Actor name', MAX_LENGTH.name)
  const characterError = checkText(input.character, 'Character name', MAX_LENGTH.character)

  if (!nameError && !characterError) {
    const wanted = castKey(input.name, input.character)
    const isDuplicate = existing.some(
      (member) => member.id !== editingId && castKey(member.name, member.character) === wanted,
    )
    if (isDuplicate) {
      nameError = `${normalizeText(input.name)} is already listed as ${normalizeText(input.character)}.`
    }
  }

  return collect<CastInput>([
    ['name', nameError],
    ['character', characterError],
    ['callTime', checkTime(input.callTime, 'Call time')],
  ])
}

import type { CastMember, Scene } from '../types/callSheet'

/** Strict 24-hour HH:mm, the format produced by <input type="time">. */
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

export function isValidTime(time: string): boolean {
  return TIME_PATTERN.test(time)
}

/** Minutes since midnight, or null when the value is not a valid HH:mm. */
export function timeToMinutes(time: string): number | null {
  const match = TIME_PATTERN.exec(time)
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

/** "14:00" -> "02:00 PM". Returns '' for an invalid value. */
export function formatTime(time: string): string {
  const minutes = timeToMinutes(time)
  if (minutes === null) return ''

  const hours24 = Math.floor(minutes / 60)
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  const period = hours24 >= 12 ? 'PM' : 'AM'
  return `${String(hours12).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')} ${period}`
}

/** Chronological comparator. Missing/invalid times sort last. */
export function compareTimes(a: string, b: string): number {
  const first = timeToMinutes(a) ?? Number.POSITIVE_INFINITY
  const second = timeToMinutes(b) ?? Number.POSITIVE_INFINITY
  if (first === second) return 0
  return first < second ? -1 : 1
}

/** Formats single-digit numeric scene numbers as two digits ("1" -> "01", "2A" -> "2A"). */
export function formatSceneNumber(sceneNumber: string): string {
  return /^\d$/.test(sceneNumber) ? `0${sceneNumber}` : sceneNumber
}

/** Scenes by shooting time; ties broken by scene number (1, 2, 10 — not 1, 10, 2). */
export function sortScenes(scenes: readonly Scene[]): Scene[] {
  return [...scenes].sort(
    (a, b) =>
      compareTimes(a.shootingTime, b.shootingTime) ||
      a.sceneNumber.localeCompare(b.sceneNumber, undefined, { numeric: true }),
  )
}

/** Cast by call time; ties broken by actor name. */
export function sortCast(cast: readonly CastMember[]): CastMember[] {
  return [...cast].sort(
    (a, b) => compareTimes(a.callTime, b.callTime) || a.name.localeCompare(b.name),
  )
}

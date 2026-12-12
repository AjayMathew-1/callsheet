const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const

/**
 * A shoot date is a calendar date (YYYY-MM-DD), not an instant in time.
 * It is therefore handled with UTC arithmetic only: the same string always gives
 * the same year/month/day/weekday in every time zone, with no DST or off-by-one
 * risk. (`new Date('2026-12-20')` followed by local getters would shift a day
 * west of UTC.) Past, present and future dates are all valid.
 */
function parseDate(value: string): { year: number; month: number; day: number; weekday: number } | null {
  const match = DATE_PATTERN.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day) // setUTCFullYear avoids the 0–99 → 1900s mapping
  const isRealDate =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return isRealDate ? { year, month, day, weekday: date.getUTCDay() } : null
}

export function isValidDate(value: string): boolean {
  return parseDate(value) !== null
}

/** Today's local calendar date formatted as YYYY-MM-DD (for <input type="date" min={...}>). */
export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** True when `value` is a valid YYYY-MM-DD calendar date strictly earlier than `today`. */
export function isPastDate(value: string, today: string = getTodayDateString()): boolean {
  return isValidDate(value) && value < today
}

/** "2026-12-20" -> "Sunday, 20 December 2026". Returns '' for an invalid value. */
export function formatLongDate(value: string): string {
  const parsed = parseDate(value)
  if (!parsed) return ''
  return `${WEEKDAYS[parsed.weekday]}, ${parsed.day} ${MONTHS[parsed.month - 1]} ${parsed.year}`
}

const timestampFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

/** ISO timestamp -> a short local date/time. Returns '' for an invalid value. */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : timestampFormat.format(date)
}

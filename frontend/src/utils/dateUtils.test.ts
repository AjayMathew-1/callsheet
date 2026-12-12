import { describe, expect, it } from 'vitest'
import {
  formatLongDate,
  formatTimestamp,
  getTodayDateString,
  isPastDate,
  isValidDate,
} from './dateUtils'

function localDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

describe('isValidDate', () => {
  it('accepts a past date', () => {
    expect(isValidDate('1999-01-31')).toBe(true)
    expect(isValidDate('2020-02-29')).toBe(true) // leap day
  })

  it("accepts today's date", () => {
    expect(isValidDate(localDateString(new Date()))).toBe(true)
  })

  it('accepts a future date', () => {
    expect(isValidDate('2099-12-31')).toBe(true)
  })

  it.each(['', '2026-13-01', '2026-02-30', '2025-02-29', '20-12-2026', '2026-1-5', 'tomorrow'])(
    'rejects %j',
    (value) => {
      expect(isValidDate(value)).toBe(false)
    },
  )
})

describe('getTodayDateString and isPastDate', () => {
  it('formats a local Date as YYYY-MM-DD', () => {
    expect(getTodayDateString(new Date(2026, 11, 12, 23, 45))).toBe('2026-12-12')
    expect(getTodayDateString(new Date(2026, 0, 5, 1, 15))).toBe('2026-01-05')
  })

  it('flags dates before today as past, while allowing today and future dates', () => {
    expect(isPastDate('2026-12-11', '2026-12-12')).toBe(true)
    expect(isPastDate('1999-01-31', '2026-12-12')).toBe(true)
    expect(isPastDate('2026-12-12', '2026-12-12')).toBe(false)
    expect(isPastDate('2026-12-20', '2026-12-12')).toBe(false)
    expect(isPastDate('not-a-date', '2026-12-12')).toBe(false)
  })
})

describe('formatLongDate', () => {
  it('formats the brief\'s shoot date', () => {
    expect(formatLongDate('2026-12-20')).toBe('Sunday, 20 December 2026')
  })

  it('formats past dates and month/year boundaries', () => {
    expect(formatLongDate('2000-01-01')).toBe('Saturday, 1 January 2000')
    expect(formatLongDate('2024-02-29')).toBe('Thursday, 29 February 2024')
    expect(formatLongDate('2026-12-31')).toBe('Thursday, 31 December 2026')
  })

  it('returns an empty string for empty or invalid input', () => {
    expect(formatLongDate('')).toBe('')
    expect(formatLongDate('2026-02-30')).toBe('')
  })

  it('never shifts the day, whatever the time zone', () => {
    const original = process.env.TZ
    try {
      for (const tz of ['Pacific/Pago_Pago', 'America/Los_Angeles', 'UTC', 'Asia/Kolkata', 'Pacific/Kiritimati']) {
        process.env.TZ = tz
        expect(formatLongDate('2026-12-20')).toBe('Sunday, 20 December 2026')
        // A DST-transition day in the US, and the day after.
        expect(formatLongDate('2026-03-08')).toBe('Sunday, 8 March 2026')
        expect(formatLongDate('2026-03-09')).toBe('Monday, 9 March 2026')
      }
    } finally {
      if (original === undefined) delete process.env.TZ
      else process.env.TZ = original
    }
  })

  it('survives a save/reload round trip unchanged (it is just a string)', () => {
    const stored = JSON.stringify({ date: '2026-12-20' })
    const reloaded = JSON.parse(stored) as { date: string }
    expect(reloaded.date).toBe('2026-12-20')
    expect(formatLongDate(reloaded.date)).toBe('Sunday, 20 December 2026')
  })
})

describe('formatTimestamp', () => {
  it('returns an empty string for an invalid timestamp', () => {
    expect(formatTimestamp('not a date')).toBe('')
  })

  it('formats a valid ISO timestamp as non-empty text', () => {
    expect(formatTimestamp('2026-12-12T10:00:00.000Z')).not.toBe('')
  })
})

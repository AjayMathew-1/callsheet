import { describe, expect, it } from 'vitest'
import type { CastMember, Scene } from '../types/callSheet'
import { compareTimes, formatTime, isValidTime, sortCast, sortScenes, timeToMinutes } from './timeUtils'

describe('formatTime', () => {
  it.each([
    ['00:00', '12:00 AM'],
    ['06:30', '06:30 AM'],
    ['12:00', '12:00 PM'],
    ['14:00', '02:00 PM'],
    ['23:59', '11:59 PM'],
  ])('formats %s as %s', (input, expected) => {
    expect(formatTime(input)).toBe(expected)
  })

  it('returns an empty string for invalid input', () => {
    expect(formatTime('')).toBe('')
    expect(formatTime('25:00')).toBe('')
    expect(formatTime('7:30')).toBe('')
  })
})

describe('time parsing', () => {
  it('converts to minutes since midnight', () => {
    expect(timeToMinutes('01:30')).toBe(90)
    expect(timeToMinutes('nope')).toBeNull()
  })

  it('validates HH:mm', () => {
    expect(isValidTime('09:05')).toBe(true)
    expect(isValidTime('24:00')).toBe(false)
    expect(isValidTime('09:60')).toBe(false)
  })

  it('sorts invalid times last', () => {
    expect(compareTimes('09:00', '')).toBeLessThan(0)
  })
})

describe('chronological sorting', () => {
  const scene = (id: string, sceneNumber: string, shootingTime: string): Scene => ({
    id,
    sceneNumber,
    description: id,
    shootingTime,
  })
  const actor = (id: string, name: string, callTime: string): CastMember => ({
    id,
    name,
    character: id,
    callTime,
  })

  it('orders scenes by time regardless of insertion order or scene number', () => {
    const sorted = sortScenes([
      scene('c', '1', '14:00'),
      scene('a', '4', '07:30'),
      scene('b', '2', '09:00'),
    ])
    expect(sorted.map((s) => s.id)).toEqual(['a', 'b', 'c'])
  })

  it('breaks scene ties numerically (2 before 10)', () => {
    const sorted = sortScenes([scene('x', '10', '09:00'), scene('y', '2', '09:00')])
    expect(sorted.map((s) => s.sceneNumber)).toEqual(['2', '10'])
  })

  it('orders cast by call time, ties by name, without mutating the input', () => {
    const input = [
      actor('3', 'Zed', '09:00'),
      actor('1', 'Beth', '06:30'),
      actor('2', 'Anna', '09:00'),
    ]
    const sorted = sortCast(input)
    expect(sorted.map((c) => c.name)).toEqual(['Beth', 'Anna', 'Zed'])
    expect(input.map((c) => c.name)).toEqual(['Zed', 'Beth', 'Anna'])
  })

  it('sorts 12 AM/PM edge cases correctly (00:15 before 12:05)', () => {
    const sorted = sortCast([actor('1', 'Noon', '12:05'), actor('2', 'Midnight', '00:15')])
    expect(sorted.map((c) => c.name)).toEqual(['Midnight', 'Noon'])
  })
})

describe('minute precision and boundaries', () => {
  const actor = (id: string, callTime: string): CastMember => ({
    id,
    name: id,
    character: id,
    callTime,
  })

  it.each(['00:00', '06:01', '06:02', '06:03', '09:47', '13:26', '23:59'])(
    'accepts %s and keeps it exactly as entered',
    (time) => {
      expect(isValidTime(time)).toBe(true)
      expect(timeToMinutes(time)).not.toBeNull()
      // Sorting copies and never rewrites a time value.
      expect(sortCast([actor('a', time)])[0]?.callTime).toBe(time)
    },
  )

  it.each(['', '24:00', '23:60', '6:01', '06:1', '06:01:30', '0601', 'ab:cd', ' 06:01'])(
    'rejects %j',
    (time) => {
      expect(isValidTime(time)).toBe(false)
    },
  )

  it('formats minute-level times correctly', () => {
    expect(formatTime('06:01')).toBe('06:01 AM')
    expect(formatTime('09:47')).toBe('09:47 AM')
    expect(formatTime('13:26')).toBe('01:26 PM')
    expect(formatTime('23:59')).toBe('11:59 PM')
    expect(formatTime('00:01')).toBe('12:01 AM')
  })

  it('orders times one minute apart', () => {
    const sorted = sortCast([actor('c', '06:03'), actor('a', '06:01'), actor('b', '06:02')])
    expect(sorted.map((m) => m.callTime)).toEqual(['06:01', '06:02', '06:03'])
  })

  it('treats midnight as the very start of the day and 23:59 as the end', () => {
    const sorted = sortCast([actor('late', '23:59'), actor('noon', '12:00'), actor('mid', '00:00')])
    expect(sorted.map((m) => m.callTime)).toEqual(['00:00', '12:00', '23:59'])
    expect(formatTime('00:00')).toBe('12:00 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
  })

  it('sorts every minute of the day in strictly increasing order', () => {
    const all: string[] = []
    for (let m = 0; m < 24 * 60; m++) {
      all.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
    }
    const shuffled = [...all].reverse()
    const sorted = sortCast(shuffled.map((t, i) => actor(String(i), t))).map((m) => m.callTime)
    expect(sorted).toEqual(all)
  })
})

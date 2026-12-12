import { describe, expect, it } from 'vitest'
import type { CastMember, Scene } from '../types/callSheet'
import { getTodayDateString } from './dateUtils'
import {
  hasErrors,
  normalizeCastInput,
  normalizeSceneInput,
  normalizeText,
  validateCast,
  validateScene,
  validateShootDetails,
} from './validation'

const scenes: Scene[] = [
  { id: 'a', sceneNumber: '1', description: 'Hero introduction', shootingTime: '07:30' },
  { id: 'b', sceneNumber: '2A', description: 'Family conversation', shootingTime: '09:00' },
]

const cast: CastMember[] = [
  { id: 'c1', name: 'Ajay Mathew', character: 'Hero', callTime: '06:30' },
  { id: 'c2', name: 'Anu Varghese', character: 'Heroine', callTime: '07:00' },
]

describe('normalizeText', () => {
  it('trims and collapses internal whitespace', () => {
    expect(normalizeText('  Hero \t  intro\n ')).toBe('Hero intro')
  })
})

describe('validateScene', () => {
  const valid = { sceneNumber: '3', description: 'Action', shootingTime: '11:30' }

  it('accepts a valid scene, including minute-level times', () => {
    expect(hasErrors(validateScene(valid, scenes))).toBe(false)
    expect(hasErrors(validateScene({ ...valid, shootingTime: '09:47' }, scenes))).toBe(false)
  })

  it('requires every field (whitespace-only counts as empty)', () => {
    const errors = validateScene({ sceneNumber: '  ', description: ' \t ', shootingTime: '' }, scenes)
    expect(errors.sceneNumber).toBe('Scene number is required.')
    expect(errors.description).toBe('Description is required.')
    expect(errors.shootingTime).toBe('Shooting time is required.')
  })

  it('rejects a duplicate scene number, ignoring case, leading zeros and extra spaces', () => {
    expect(validateScene({ ...valid, sceneNumber: ' 2a ' }, scenes).sceneNumber).toMatch(/already exists/)
    expect(validateScene({ ...valid, sceneNumber: '01' }, scenes).sceneNumber).toMatch(/already exists/)
    expect(validateScene({ ...valid, sceneNumber: '2   A' }, [
      { id: 'x', sceneNumber: '2 A', description: 'd', shootingTime: '08:00' },
    ]).sceneNumber).toMatch(/already exists/)
  })

  it('allows an edited scene to keep its own number', () => {
    expect(validateScene({ ...valid, sceneNumber: '1' }, scenes, 'a').sceneNumber).toBeUndefined()
  })

  it("still rejects taking another scene's number while editing", () => {
    expect(validateScene({ ...valid, sceneNumber: '2A' }, scenes, 'a').sceneNumber).toBeDefined()
  })

  it('rejects a malformed time', () => {
    expect(validateScene({ ...valid, shootingTime: '25:99' }, scenes).shootingTime).toBeDefined()
  })

  it('accepts a description at the limit and rejects one over it', () => {
    expect(validateScene({ ...valid, description: 'x'.repeat(120) }, scenes).description).toBeUndefined()
    expect(validateScene({ ...valid, description: 'x'.repeat(121) }, scenes).description).toMatch(/120/)
  })

  it('measures length after normalising whitespace', () => {
    const padded = `  ${'x'.repeat(120)}  `
    expect(validateScene({ ...valid, description: padded }, scenes).description).toBeUndefined()
  })
})

describe('validateCast', () => {
  const valid = { name: 'Rahul Dev', character: 'Villain', callTime: '08:00' }

  it('accepts a valid cast member', () => {
    expect(hasErrors(validateCast(valid, cast))).toBe(false)
  })

  it('requires name, character and call time', () => {
    const errors = validateCast({ name: '', character: ' ', callTime: '' }, cast)
    expect(Object.keys(errors).sort()).toEqual(['callTime', 'character', 'name'])
  })

  it('rejects an invalid call time', () => {
    expect(validateCast({ ...valid, callTime: '24:01' }, cast).callTime).toBeDefined()
  })

  it('rejects the same actor listed twice for the same character', () => {
    const errors = validateCast({ ...valid, name: ' ajay  mathew ', character: 'HERO' }, cast)
    expect(errors.name).toMatch(/already listed/)
  })

  it('allows the same actor in a different role, and a shared name for different characters', () => {
    expect(hasErrors(validateCast({ ...valid, name: 'Ajay Mathew', character: 'Young Hero' }, cast))).toBe(false)
  })

  it('allows an edited member to keep their own name and character', () => {
    expect(hasErrors(validateCast({ name: 'Ajay Mathew', character: 'Hero', callTime: '05:15' }, cast, 'c1'))).toBe(false)
  })
})

describe('normalise inputs before saving', () => {
  it('cleans scene text but never touches the time', () => {
    expect(normalizeSceneInput({ sceneNumber: ' 5 ', description: '  Big   chase ', shootingTime: '09:47' })).toEqual({
      sceneNumber: '5',
      description: 'Big chase',
      shootingTime: '09:47',
    })
  })

  it('cleans cast text but never touches the time', () => {
    expect(normalizeCastInput({ name: ' Anu   V ', character: ' Heroine ', callTime: '06:01' })).toEqual({
      name: 'Anu V',
      character: 'Heroine',
      callTime: '06:01',
    })
  })
})

describe('validateShootDetails', () => {
  it('accepts today and future dates', () => {
    const today = getTodayDateString()
    for (const date of [today, '2099-12-31']) {
      expect(
        hasErrors(validateShootDetails({ date, location: 'Film City', generalCallTime: '07:00' })),
      ).toBe(false)
    }
  })

  it('rejects dates before today', () => {
    expect(
      validateShootDetails(
        { date: '2026-12-11', location: 'Film City', generalCallTime: '07:00' },
        '2026-12-12',
      ).date,
    ).toBe('Shoot date cannot be in the past.')
    expect(
      validateShootDetails({ date: '1999-01-31', location: 'Film City', generalCallTime: '07:00' })
        .date,
    ).toBe('Shoot date cannot be in the past.')
  })

  it('flags missing fields and impossible dates with specific messages', () => {
    const empty = validateShootDetails({ date: '', location: '', generalCallTime: '' })
    expect(empty.date).toBe('Shoot date is required.')
    expect(empty.location).toBe('Shoot location is required.')
    expect(empty.generalCallTime).toBe('General call time is required.')

    expect(
      validateShootDetails(
        { date: '2026-02-30', location: 'x', generalCallTime: '07:00' },
        '2026-01-01',
      ).date,
    ).toBe('Enter a valid shoot date.')
  })

  it('rejects a whitespace-only or over-long location', () => {
    const today = getTodayDateString()
    expect(
      validateShootDetails({ date: today, location: '   ', generalCallTime: '07:00' }).location,
    ).toBeDefined()
    expect(
      validateShootDetails({ date: today, location: 'x'.repeat(121), generalCallTime: '07:00' })
        .location,
    ).toMatch(/120/)
  })
})

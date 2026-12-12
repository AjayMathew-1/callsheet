import { describe, expect, it } from 'vitest'
import type { CallSheet, Scene } from '../types/callSheet'
import { createSampleCallSheet } from '../services/sampleData'
import { callSheetReducer } from './callSheetReducer'

const AT = '2026-12-12T10:00:00.000Z'

function baseSheet(): CallSheet {
  return {
    id: 'sheet-1',
    shootDetails: { date: '2026-12-20', location: 'Studio', generalCallTime: '07:00' },
    scenes: [],
    cast: [],
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

const scene = (id: string, sceneNumber: string, shootingTime: string): Scene => ({
  id,
  sceneNumber,
  description: `Scene ${sceneNumber}`,
  shootingTime,
})

describe('callSheetReducer — scenes', () => {
  it('adds a scene and stamps updatedAt', () => {
    const next = callSheetReducer(baseSheet(), {
      type: 'scene/add',
      scene: scene('s1', '1', '09:00'),
      at: AT,
    })
    expect(next.scenes).toHaveLength(1)
    expect(next.scenes[0]?.id).toBe('s1')
    expect(next.updatedAt).toBe(AT)
  })

  it('edits only the targeted scene and keeps its id', () => {
    const start = { ...baseSheet(), scenes: [scene('s1', '1', '09:00'), scene('s2', '2', '10:00')] }
    const next = callSheetReducer(start, {
      type: 'scene/update',
      id: 's2',
      input: { sceneNumber: '2A', description: 'Rewritten', shootingTime: '12:00' },
      at: AT,
    })
    expect(next.scenes[0]).toEqual(start.scenes[0])
    expect(next.scenes[1]).toEqual({
      id: 's2',
      sceneNumber: '2A',
      description: 'Rewritten',
      shootingTime: '12:00',
    })
  })

  it('deletes only the targeted scene', () => {
    const start = { ...baseSheet(), scenes: [scene('s1', '1', '09:00'), scene('s2', '2', '10:00')] }
    const next = callSheetReducer(start, { type: 'scene/delete', id: 's1', at: AT })
    expect(next.scenes.map((s) => s.id)).toEqual(['s2'])
  })

  it('does not mutate the previous state', () => {
    const start = { ...baseSheet(), scenes: [scene('s1', '1', '09:00')] }
    callSheetReducer(start, { type: 'scene/delete', id: 's1', at: AT })
    expect(start.scenes).toHaveLength(1)
  })

  it('drops the sample flag once a sample scene is edited', () => {
    const start = { ...baseSheet(), scenes: [{ ...scene('s1', '1', '09:00'), isSample: true }] }
    const next = callSheetReducer(start, {
      type: 'scene/update',
      id: 's1',
      input: { sceneNumber: '1', description: 'Mine now', shootingTime: '09:00' },
      at: AT,
    })
    expect(next.scenes[0]?.isSample).toBeUndefined()
  })
})

describe('callSheetReducer — cast', () => {
  const member = { id: 'c1', name: 'Ajay Mathew', character: 'Hero', callTime: '06:30' }

  it('adds, edits and deletes a cast member', () => {
    const added = callSheetReducer(baseSheet(), { type: 'cast/add', member, at: AT })
    expect(added.cast).toEqual([member])

    const edited = callSheetReducer(added, {
      type: 'cast/update',
      id: 'c1',
      input: { name: 'Ajay M', character: 'Lead', callTime: '07:00' },
      at: AT,
    })
    expect(edited.cast).toEqual([{ id: 'c1', name: 'Ajay M', character: 'Lead', callTime: '07:00' }])

    const deleted = callSheetReducer(edited, { type: 'cast/delete', id: 'c1', at: AT })
    expect(deleted.cast).toEqual([])
  })
})

describe('callSheetReducer — shoot details and samples', () => {
  it('merges a partial update into shoot details', () => {
    const next = callSheetReducer(baseSheet(), {
      type: 'details/update',
      patch: { location: 'Bangalore Film City' },
      at: AT,
    })
    expect(next.shootDetails).toEqual({
      date: '2026-12-20',
      location: 'Bangalore Film City',
      generalCallTime: '07:00',
    })
  })

  it('loads a replacement sheet while keeping the sheet id', () => {
    const sample = createSampleCallSheet()
    const next = callSheetReducer(baseSheet(), { type: 'sample/load', sheet: sample, at: AT })
    expect(next.id).toBe('sheet-1')
    expect(next.scenes).toEqual(sample.scenes)
    expect(next.cast).toEqual(sample.cast)
    expect(next.shootDetails).toEqual(sample.shootDetails)
  })

  it('removes only sample entries', () => {
    const sample = createSampleCallSheet()
    const userScene = scene('mine', '9', '16:00')
    const start = { ...sample, scenes: [...sample.scenes, userScene] }
    const next = callSheetReducer(start, { type: 'sample/remove', at: AT })
    expect(next.scenes).toEqual([userScene])
    expect(next.cast).toEqual([])
  })
})

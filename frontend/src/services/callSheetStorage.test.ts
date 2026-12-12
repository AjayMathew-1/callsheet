import { describe, expect, it } from 'vitest'
import {
  CORRUPT_BACKUP_KEY,
  SCHEMA_VERSION,
  STORAGE_KEY,
  loadCallSheet,
  saveCallSheet,
  type StorageLike,
} from './callSheetStorage'
import { createSampleCallSheet } from './sampleData'

/** Minimal in-memory Storage so these tests don't depend on a browser. */
function createMemoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const storage: StorageLike = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  }
  return { storage, data }
}

describe('loading', () => {
  it('starts with an empty call sheet when nothing is saved', () => {
    const { storage } = createMemoryStorage()
    const sheet = loadCallSheet(storage)
    expect(sheet.shootDetails).toEqual({ date: '', location: '', generalCallTime: '' })
    expect(sheet.scenes).toEqual([])
    expect(sheet.cast).toEqual([])
  })

  it('works without storage at all (missing storage)', () => {
    expect(loadCallSheet(null).scenes).toEqual([])
    expect(saveCallSheet(createSampleCallSheet(), null)).toBe(false)
  })

  it('does not throw when reading throws', () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => undefined,
    }
    expect(loadCallSheet(broken).scenes).toEqual([])
  })
})

describe('saving and reloading', () => {
  it('round-trips every shoot detail, scene and cast member', () => {
    const { storage } = createMemoryStorage()
    const original = createSampleCallSheet()
    original.shootDetails = { date: '2026-12-20', location: 'Mysore Palace', generalCallTime: '06:01' }
    original.scenes.pop()
    original.cast[0] = { id: 'edited', name: 'New Name', character: 'Lead', callTime: '09:47' }

    expect(saveCallSheet(original, storage)).toBe(true)
    expect(loadCallSheet(storage)).toEqual(original)
  })

  it('preserves a past date and exact minutes', () => {
    const { storage } = createMemoryStorage()
    const sheet = createSampleCallSheet()
    sheet.shootDetails = { date: '1999-01-31', location: 'Archive', generalCallTime: '23:59' }
    saveCallSheet(sheet, storage)
    expect(loadCallSheet(storage).shootDetails).toEqual(sheet.shootDetails)
  })

  it('a deletion persists: the removed record is gone after reload', () => {
    const { storage } = createMemoryStorage()
    const sheet = createSampleCallSheet()
    const removed = sheet.scenes[0]!
    sheet.scenes = sheet.scenes.filter((s) => s.id !== removed.id)
    saveCallSheet(sheet, storage)
    expect(loadCallSheet(storage).scenes.map((s) => s.id)).not.toContain(removed.id)
  })

  it('writes the versioned envelope under the documented key', () => {
    const { storage, data } = createMemoryStorage()
    const sheet = createSampleCallSheet()
    saveCallSheet(sheet, storage)

    const stored = JSON.parse(data.get(STORAGE_KEY) ?? 'null') as { version: number; callSheet: unknown }
    expect(stored.version).toBe(SCHEMA_VERSION)
    expect(stored.callSheet).toEqual(sheet)
  })

  it('reports failure instead of throwing when the browser refuses a write', () => {
    const full: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      },
    }
    expect(saveCallSheet(createSampleCallSheet(), full)).toBe(false)
  })
})

describe('migration', () => {
  it('reads the original unversioned format and keeps all data', () => {
    const legacy = createSampleCallSheet()
    const { storage } = createMemoryStorage({ [STORAGE_KEY]: JSON.stringify(legacy) })
    expect(loadCallSheet(storage)).toEqual(legacy)
  })

  it('upgrades legacy data to the versioned format on the next save', () => {
    const legacy = createSampleCallSheet()
    const { storage, data } = createMemoryStorage({ [STORAGE_KEY]: JSON.stringify(legacy) })
    saveCallSheet(loadCallSheet(storage), storage)
    const stored = JSON.parse(data.get(STORAGE_KEY) ?? 'null') as { version: number }
    expect(stored.version).toBe(SCHEMA_VERSION)
  })

  it('does not guess at an unknown (newer) version: backs it up and starts empty', () => {
    const future = JSON.stringify({ version: SCHEMA_VERSION + 1, callSheet: createSampleCallSheet() })
    const { storage, data } = createMemoryStorage({ [STORAGE_KEY]: future })
    expect(loadCallSheet(storage).scenes).toEqual([])
    expect(data.get(CORRUPT_BACKUP_KEY)).toBe(future)
  })
})

describe('corrupted data recovery', () => {
  it('recovers from invalid JSON and keeps a backup of the bad data', () => {
    const { storage, data } = createMemoryStorage({ [STORAGE_KEY]: '{not json' })
    expect(loadCallSheet(storage).cast).toEqual([])
    expect(data.get(CORRUPT_BACKUP_KEY)).toBe('{not json')
  })

  it('rejects valid JSON of the wrong shape', () => {
    const wrong = JSON.stringify({ id: 'x', scenes: 'nope' })
    const { storage, data } = createMemoryStorage({ [STORAGE_KEY]: wrong })
    expect(loadCallSheet(storage).scenes).toEqual([])
    expect(data.get(CORRUPT_BACKUP_KEY)).toBe(wrong)
  })

  it('rejects entries with the wrong field types', () => {
    const tampered = JSON.parse(JSON.stringify(createSampleCallSheet())) as {
      cast: Array<{ callTime: unknown }>
    }
    tampered.cast[0]!.callTime = 630
    const { storage, data } = createMemoryStorage({ [STORAGE_KEY]: JSON.stringify(tampered) })
    expect(loadCallSheet(storage).cast).toEqual([])
    expect(data.has(CORRUPT_BACKUP_KEY)).toBe(true)
  })

  it('rejects duplicate record ids', () => {
    const sheet = createSampleCallSheet()
    sheet.scenes[1]!.id = sheet.scenes[0]!.id
    const { storage } = createMemoryStorage({ [STORAGE_KEY]: JSON.stringify(sheet) })
    expect(loadCallSheet(storage).scenes).toEqual([])
  })

  it('still loads when the backup write itself fails', () => {
    const storage: StorageLike = {
      getItem: () => '{broken',
      setItem: () => {
        throw new Error('full')
      },
    }
    expect(loadCallSheet(storage).scenes).toEqual([])
  })
})

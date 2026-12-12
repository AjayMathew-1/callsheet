import type { CallSheet, CastMember, Scene } from '../types/callSheet'
import { createEmptyCallSheet } from './sampleData'

/**
 * localStorage key. Everything is stored as one JSON document under this key.
 * The "v1" in the key names the *storage location*; the format inside is
 * versioned separately by `SCHEMA_VERSION` so it can be migrated in place.
 */
export const STORAGE_KEY = 'pauly-jr-pictures:call-sheet:v1'
/** Unreadable data is copied here (once per load) before being replaced, so nothing is destroyed silently. */
export const CORRUPT_BACKUP_KEY = `${STORAGE_KEY}:corrupt`
/** Archived call sheets saved when starting a "+ New Sheet". */
export const HISTORY_STORAGE_KEY = 'pauly-jr-pictures:call-sheet-history:v1'
const MAX_HISTORY_ITEMS = 20

/**
 * Version of the JSON format written under STORAGE_KEY.
 *  - (no version field): the original format — the CallSheet object stored bare. Still read, then rewritten as v1.
 *  - 1: `{ version: 1, callSheet: CallSheet }`
 * A version we don't know (e.g. written by a newer build) is NOT guessed at: it is backed up and ignored.
 */
export const SCHEMA_VERSION = 1

/** The subset of the Web Storage API we use — lets tests pass an in-memory fake. */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

/** localStorage can be missing or throw (private mode, blocked cookies, SSR). */
export function getBrowserStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isOptionalBoolean(value: unknown): value is boolean | undefined {
  return value === undefined || typeof value === 'boolean'
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string'
}

function isScene(value: unknown): value is Scene {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.sceneNumber === 'string' &&
    typeof value.description === 'string' &&
    typeof value.shootingTime === 'string' &&
    isOptionalBoolean(value.isSample)
  )
}

function isCastMember(value: unknown): value is CastMember {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.character === 'string' &&
    typeof value.callTime === 'string' &&
    isOptionalBoolean(value.isSample)
  )
}

function hasUniqueIds(items: ReadonlyArray<{ id: string }>): boolean {
  return new Set(items.map((item) => item.id)).size === items.length
}

/** Validates untrusted JSON. Returns null unless it is a well-formed CallSheet. */
export function parseCallSheet(value: unknown): CallSheet | null {
  if (!isRecord(value)) return null
  const { id, shootDetails, scenes, cast, shootDayLabel, productionNote, updatedAt } = value

  if (typeof id !== 'string' || typeof updatedAt !== 'string') return null
  if (!isOptionalString(shootDayLabel) || !isOptionalString(productionNote)) return null
  if (!isRecord(shootDetails)) return null
  if (
    typeof shootDetails.date !== 'string' ||
    typeof shootDetails.location !== 'string' ||
    typeof shootDetails.generalCallTime !== 'string'
  ) {
    return null
  }
  if (!Array.isArray(scenes) || !scenes.every(isScene) || !hasUniqueIds(scenes)) return null
  if (!Array.isArray(cast) || !cast.every(isCastMember) || !hasUniqueIds(cast)) return null

  const sheet: CallSheet = {
    id,
    shootDetails: {
      date: shootDetails.date,
      location: shootDetails.location,
      generalCallTime: shootDetails.generalCallTime,
    },
    scenes,
    cast,
    updatedAt,
  }
  if (shootDayLabel !== undefined) sheet.shootDayLabel = shootDayLabel
  if (productionNote !== undefined) sheet.productionNote = productionNote
  return sheet
}

/** Reads any known stored format (current envelope or legacy bare sheet). null = unusable. */
export function parseStoredData(value: unknown): CallSheet | null {
  if (isRecord(value) && 'version' in value) {
    return value.version === SCHEMA_VERSION ? parseCallSheet(value.callSheet) : null
  }
  return parseCallSheet(value) // legacy, unversioned
}

/**
 * Loads the saved call sheet. Never throws: with nothing saved (or storage
 * unavailable) it returns an empty sheet; with unreadable data it keeps a raw
 * copy under CORRUPT_BACKUP_KEY and returns an empty sheet.
 */
export function loadCallSheet(storage: StorageLike | null = getBrowserStorage()): CallSheet {
  if (!storage) return createEmptyCallSheet()

  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return createEmptyCallSheet()
  }
  if (raw === null) return createEmptyCallSheet()

  try {
    const parsed = parseStoredData(JSON.parse(raw))
    if (parsed) return parsed
  } catch {
    // Invalid JSON — handled below together with a wrong shape or unknown version.
  }

  try {
    storage.setItem(CORRUPT_BACKUP_KEY, raw)
  } catch {
    // Backup is best-effort only.
  }
  return createEmptyCallSheet()
}

/** Persists the call sheet. Returns false if the browser refused (quota, private mode). */
export function saveCallSheet(
  callSheet: CallSheet,
  storage: StorageLike | null = getBrowserStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: SCHEMA_VERSION, callSheet }))
    return true
  } catch {
    return false
  }
}

/** Loads previously archived call sheets for the History drawer. Never throws. */
export function loadCallSheetHistory(
  storage: StorageLike | null = getBrowserStorage(),
): CallSheet[] {
  if (!storage) return []
  try {
    const raw = storage.getItem(HISTORY_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(parseCallSheet).filter((item): item is CallSheet => item !== null)
  } catch {
    return []
  }
}

/** Persists the archived history list (most recent first, capped at 20 sheets). */
export function saveCallSheetHistory(
  history: readonly CallSheet[],
  storage: StorageLike | null = getBrowserStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, MAX_HISTORY_ITEMS)))
    return true
  } catch {
    return false
  }
}

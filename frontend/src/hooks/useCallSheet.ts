import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import {
  loadCallSheet,
  loadCallSheetHistory,
  saveCallSheet,
  saveCallSheetHistory,
} from '../services/callSheetStorage'
import { createEmptyCallSheet, createSampleCallSheet } from '../services/sampleData'
import type {
  CallSheet,
  CastInput,
  SaveStatus,
  SceneInput,
  ShootDetails,
} from '../types/callSheet'
import { createId } from '../utils/id'
import { sortCast, sortScenes } from '../utils/timeUtils'
import { callSheetReducer } from './callSheetReducer'

const timestamp = (): string => new Date().toISOString()

function isSheetBlank(sheet: CallSheet): boolean {
  const { date, location, generalCallTime } = sheet.shootDetails
  return (
    !date &&
    !location &&
    !generalCallTime &&
    sheet.scenes.length === 0 &&
    sheet.cast.length === 0
  )
}

/**
 * Single source of truth for the call sheet and archived sheet history.
 * - state lives in one reducer, loaded lazily from localStorage;
 * - every change is saved by one effect;
 * - sorted views are derived (memoised), never stored twice.
 */
export function useCallSheet() {
  const [callSheet, dispatch] = useReducer(callSheetReducer, null, () => loadCallSheet())
  const [history, setHistory] = useState<CallSheet[]>(() => loadCallSheetHistory())
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved')

  useEffect(() => {
    setSaveStatus(saveCallSheet(callSheet) ? 'saved' : 'error')
  }, [callSheet])

  useEffect(() => {
    saveCallSheetHistory(history)
  }, [history])

  const sortedScenes = useMemo(() => sortScenes(callSheet.scenes), [callSheet.scenes])
  const sortedCast = useMemo(() => sortCast(callSheet.cast), [callSheet.cast])
  const hasSampleData = useMemo(
    () => callSheet.scenes.some((s) => s.isSample) || callSheet.cast.some((m) => m.isSample),
    [callSheet.scenes, callSheet.cast],
  )
  const isEmpty = useMemo(() => isSheetBlank(callSheet), [callSheet])

  const updateShootDetails = useCallback(
    (patch: Partial<ShootDetails>) => dispatch({ type: 'details/update', patch, at: timestamp() }),
    [],
  )

  const updateSettings = useCallback(
    (settings: { shootDayLabel?: string; productionNote?: string }) =>
      dispatch({
        type: 'settings/update',
        shootDayLabel: settings.shootDayLabel,
        productionNote: settings.productionNote,
        at: timestamp(),
      }),
    [],
  )

  const addScene = useCallback(
    (input: SceneInput) =>
      dispatch({ type: 'scene/add', scene: { id: createId(), ...input }, at: timestamp() }),
    [],
  )
  const updateScene = useCallback(
    (id: string, input: SceneInput) =>
      dispatch({ type: 'scene/update', id, input, at: timestamp() }),
    [],
  )
  const deleteScene = useCallback(
    (id: string) => dispatch({ type: 'scene/delete', id, at: timestamp() }),
    [],
  )

  const addCastMember = useCallback(
    (input: CastInput) =>
      dispatch({ type: 'cast/add', member: { id: createId(), ...input }, at: timestamp() }),
    [],
  )
  const updateCastMember = useCallback(
    (id: string, input: CastInput) =>
      dispatch({ type: 'cast/update', id, input, at: timestamp() }),
    [],
  )
  const deleteCastMember = useCallback(
    (id: string) => dispatch({ type: 'cast/delete', id, at: timestamp() }),
    [],
  )

  const loadSampleData = useCallback(
    () => dispatch({ type: 'sample/load', sheet: createSampleCallSheet(), at: timestamp() }),
    [],
  )
  const removeSampleData = useCallback(
    () => dispatch({ type: 'sample/remove', at: timestamp() }),
    [],
  )

  /** Explicitly persists the current call sheet immediately and updates saveStatus. */
  const saveNow = useCallback((): boolean => {
    const ok = saveCallSheet(callSheet)
    setSaveStatus(ok ? 'saved' : 'error')
    return ok
  }, [callSheet])

  /** Archives the current non-empty sheet to History and starts a fresh blank sheet. */
  const startNewSheet = useCallback(() => {
    if (!isSheetBlank(callSheet)) {
      setHistory((prev) => [
        callSheet,
        ...prev.filter((archived) => archived.id !== callSheet.id),
      ])
    }
    dispatch({ type: 'sheet/replace', sheet: createEmptyCallSheet() })
  }, [callSheet])

  /** Restores an archived sheet from History (archiving the current one if non-empty). */
  const restoreFromHistory = useCallback(
    (sheetToRestore: CallSheet) => {
      setHistory((prev) => {
        const remaining = prev.filter((item) => item.id !== sheetToRestore.id)
        if (!isSheetBlank(callSheet) && callSheet.id !== sheetToRestore.id) {
          return [callSheet, ...remaining]
        }
        return remaining
      })
      dispatch({ type: 'sheet/replace', sheet: sheetToRestore })
    },
    [callSheet],
  )

  const deleteFromHistory = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
  }, [])

  return {
    callSheet,
    history,
    sortedScenes,
    sortedCast,
    hasSampleData,
    isEmpty,
    saveStatus,
    updateShootDetails,
    updateSettings,
    addScene,
    updateScene,
    deleteScene,
    addCastMember,
    updateCastMember,
    deleteCastMember,
    loadSampleData,
    removeSampleData,
    saveNow,
    startNewSheet,
    restoreFromHistory,
    deleteFromHistory,
  }
}

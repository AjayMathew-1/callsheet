import type {
  CallSheet,
  CastInput,
  CastMember,
  Scene,
  SceneInput,
  ShootDetails,
} from '../types/callSheet'

/**
 * Every action carries `at` (an ISO timestamp) so the reducer stays pure:
 * same state + same action always gives the same result.
 */
export type CallSheetAction =
  | { type: 'details/update'; patch: Partial<ShootDetails>; at: string }
  | { type: 'settings/update'; shootDayLabel?: string; productionNote?: string; at: string }
  | { type: 'scene/add'; scene: Scene; at: string }
  | { type: 'scene/update'; id: string; input: SceneInput; at: string }
  | { type: 'scene/delete'; id: string; at: string }
  | { type: 'cast/add'; member: CastMember; at: string }
  | { type: 'cast/update'; id: string; input: CastInput; at: string }
  | { type: 'cast/delete'; id: string; at: string }
  | { type: 'sample/load'; sheet: CallSheet; at: string }
  | { type: 'sample/remove'; at: string }
  | { type: 'sheet/replace'; sheet: CallSheet }

export function callSheetReducer(state: CallSheet, action: CallSheetAction): CallSheet {
  if (action.type === 'sheet/replace') {
    return action.sheet
  }

  const next = (changes: Partial<CallSheet>): CallSheet => ({
    ...state,
    ...changes,
    updatedAt: action.at,
  })

  switch (action.type) {
    case 'details/update':
      return next({ shootDetails: { ...state.shootDetails, ...action.patch } })

    case 'settings/update': {
      const updated: CallSheet = { ...state, updatedAt: action.at }
      if (action.shootDayLabel && action.shootDayLabel.trim()) {
        updated.shootDayLabel = action.shootDayLabel.trim()
      } else {
        delete updated.shootDayLabel
      }
      if (action.productionNote && action.productionNote.trim()) {
        updated.productionNote = action.productionNote.trim()
      } else {
        delete updated.productionNote
      }
      return updated
    }

    case 'scene/add':
      return next({ scenes: [...state.scenes, action.scene] })
    case 'scene/update':
      // Rebuilding the entity (instead of spreading) drops the `isSample` flag:
      // an edited entry now belongs to the user.
      return next({
        scenes: state.scenes.map((scene) =>
          scene.id === action.id ? { id: scene.id, ...action.input } : scene,
        ),
      })
    case 'scene/delete':
      return next({ scenes: state.scenes.filter((scene) => scene.id !== action.id) })

    case 'cast/add':
      return next({ cast: [...state.cast, action.member] })
    case 'cast/update':
      return next({
        cast: state.cast.map((member) =>
          member.id === action.id ? { id: member.id, ...action.input } : member,
        ),
      })
    case 'cast/delete':
      return next({ cast: state.cast.filter((member) => member.id !== action.id) })

    case 'sample/load':
      // Replaces the content but keeps this sheet's own id.
      return next({
        shootDetails: action.sheet.shootDetails,
        scenes: action.sheet.scenes,
        cast: action.sheet.cast,
      })

    case 'sample/remove':
      return next({
        scenes: state.scenes.filter((scene) => !scene.isSample),
        cast: state.cast.filter((member) => !member.isSample),
      })
  }
}

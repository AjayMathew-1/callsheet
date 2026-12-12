/** Shoot-day information. `date` is YYYY-MM-DD, times are 24-hour HH:mm. */
export interface ShootDetails {
  date: string
  location: string
  generalCallTime: string
}

export interface Scene {
  id: string
  sceneNumber: string
  description: string
  /** 24-hour HH:mm */
  shootingTime: string
  /** True for demo entries; dropped as soon as the user edits the entry. */
  isSample?: boolean
}

export interface CastMember {
  id: string
  name: string
  character: string
  /** 24-hour HH:mm */
  callTime: string
  /** True for demo entries; dropped as soon as the user edits the entry. */
  isSample?: boolean
}

export interface CallSheet {
  id: string
  shootDetails: ShootDetails
  scenes: Scene[]
  cast: CastMember[]
  /** Optional custom ribbon label on the preview (defaults to "SHOOT DAY 01"). */
  shootDayLabel?: string
  /** Optional custom footer production note on the preview. */
  productionNote?: string
  /** ISO timestamp of the last change. */
  updatedAt: string
}

/** What a form produces: an entity without its identity/bookkeeping fields. */
export type SceneInput = Omit<Scene, 'id' | 'isSample'>
export type CastInput = Omit<CastMember, 'id' | 'isSample'>

/** Field name -> error message. A field is absent when it is valid. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>

export type SaveStatus = 'saved' | 'error'

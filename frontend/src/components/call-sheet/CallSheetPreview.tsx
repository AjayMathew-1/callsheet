import { memo } from 'react'
import { Info } from 'lucide-react'
import type { CallSheet, CastMember, Scene } from '../../types/callSheet'
import { DEFAULT_PRODUCTION_NOTE } from '../layout/SettingsModal'
import { CallSheetHeader } from './CallSheetHeader'
import { CastSchedule } from './CastSchedule'
import { SceneSchedule } from './SceneSchedule'

interface CallSheetPreviewProps {
  shootDetails: CallSheet['shootDetails']
  /** Chronologically sorted. */
  scenes: readonly Scene[]
  /** Chronologically sorted. */
  cast: readonly CastMember[]
  shootDayLabel?: string
  productionNote?: string
}

/**
 * The call sheet as a printable paper document with a folded gold corner on screen.
 * It owns no state — it renders exactly what it is given, so it can never disagree with the editor.
 */
function CallSheetPreviewComponent({
  shootDetails,
  scenes,
  cast,
  shootDayLabel,
  productionNote,
}: CallSheetPreviewProps) {
  const note = productionNote?.trim() || DEFAULT_PRODUCTION_NOTE

  return (
    <article
      aria-label="Daily call sheet"
      className="call-sheet-document relative overflow-hidden rounded-xl bg-[#f7f7f5] p-4 text-neutral-900 shadow-2xl shadow-black/60 sm:rounded-2xl sm:p-7"
    >
      {/* Decorative folded gold dog-ear corner (screen only, hidden when printing) */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none absolute right-0 top-0 h-7 w-7 sm:h-10 sm:w-10"
      >
        <div
          className="absolute inset-0 bg-[#09090b]"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
        />
        <div
          className="absolute inset-0 rounded-bl-md bg-[#f5c518] shadow-md"
          style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
        />
      </div>

      <CallSheetHeader details={shootDetails} shootDayLabel={shootDayLabel} />
      <CastSchedule cast={cast} />
      <SceneSchedule scenes={scenes} />

      <footer className="mt-5 break-inside-avoid rounded-lg bg-neutral-200/75 px-3 py-2.5 text-[0.72rem] leading-relaxed text-neutral-700 sm:mt-6 sm:px-3.5">
        <p className="flex items-start gap-2">
          <Info aria-hidden="true" size={14} className="mt-0.5 shrink-0 text-neutral-700" />
          <span className="break-words [overflow-wrap:anywhere]">
            <strong className="font-bold text-neutral-900">Production Note:</strong> {note}
          </span>
        </p>
      </footer>
    </article>
  )
}

export const CallSheetPreview = memo(CallSheetPreviewComponent)

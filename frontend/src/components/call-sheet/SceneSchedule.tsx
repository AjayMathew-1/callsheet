import { Clapperboard } from 'lucide-react'
import type { Scene } from '../../types/callSheet'
import { formatSceneNumber, formatTime } from '../../utils/timeUtils'

interface SceneScheduleProps {
  /** Already in chronological order. */
  scenes: readonly Scene[]
}

export function SceneSchedule({ scenes }: SceneScheduleProps) {
  return (
    <section className="mt-5">
      <h3 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-neutral-900 sm:mb-2.5">
        <Clapperboard aria-hidden="true" size={16} className="shrink-0 text-neutral-900" />
        Scene Schedule
      </h3>
      {scenes.length === 0 ? (
        <p className="rounded-md border border-dashed border-neutral-300 bg-white/70 px-4 py-4 text-center text-xs text-neutral-500">
          No scenes added yet.
        </p>
      ) : (
        <table className="w-full border-collapse text-left text-xs leading-snug sm:text-[0.82rem]">
          <thead>
            <tr className="bg-[#f6df92] text-[0.63rem] uppercase tracking-wider text-neutral-800 sm:text-[0.66rem]">
              <th
                scope="col"
                className="w-12 whitespace-nowrap rounded-l px-1.5 py-2 font-bold sm:w-16 sm:px-2.5"
              >
                Scene
              </th>
              <th scope="col" className="px-1.5 py-2 font-bold sm:px-2.5">
                Description
              </th>
              <th
                scope="col"
                className="whitespace-nowrap rounded-r px-1.5 py-2 text-right font-bold sm:px-2.5"
              >
                Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 border-b border-neutral-200">
            {scenes.map((scene) => (
              <tr key={scene.id} className="break-inside-avoid align-top">
                <td className="whitespace-nowrap px-1.5 py-2 font-bold tabular-nums text-neutral-900 sm:px-2.5">
                  {formatSceneNumber(scene.sceneNumber)}
                </td>
                <td className="break-words px-1.5 py-2 text-neutral-800 [overflow-wrap:anywhere] sm:px-2.5">
                  {scene.description}
                </td>
                <td className="whitespace-nowrap px-1.5 py-2 text-right font-bold tabular-nums text-neutral-900 sm:px-2.5">
                  {formatTime(scene.shootingTime)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

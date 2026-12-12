import { Users } from 'lucide-react'
import type { CastMember } from '../../types/callSheet'
import { formatTime } from '../../utils/timeUtils'

interface CastScheduleProps {
  /** Already in chronological order. */
  cast: readonly CastMember[]
}

export function CastSchedule({ cast }: CastScheduleProps) {
  return (
    <section className="mt-5">
      <h3 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-neutral-900 sm:mb-2.5">
        <Users aria-hidden="true" size={16} className="shrink-0 text-neutral-900" />
        Cast Call Times
      </h3>
      {cast.length === 0 ? (
        <p className="rounded-md border border-dashed border-neutral-300 bg-white/70 px-4 py-4 text-center text-xs text-neutral-500">
          No cast added yet.
        </p>
      ) : (
        <table className="w-full border-collapse text-left text-xs leading-snug sm:text-[0.82rem]">
          <thead>
            <tr className="bg-[#f6df92] text-[0.63rem] uppercase tracking-wider text-neutral-800 sm:text-[0.66rem]">
              <th scope="col" className="w-6 rounded-l px-1.5 py-2 font-bold sm:w-9 sm:px-2.5">
                #
              </th>
              <th scope="col" className="px-1.5 py-2 font-bold sm:px-2.5">
                Cast
              </th>
              <th scope="col" className="px-1.5 py-2 font-bold sm:px-2.5">
                Character
              </th>
              <th
                scope="col"
                className="whitespace-nowrap rounded-r px-1.5 py-2 text-right font-bold sm:px-2.5"
              >
                Call Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 border-b border-neutral-200">
            {cast.map((member, index) => (
              <tr key={member.id} className="break-inside-avoid align-top">
                <td className="px-1.5 py-2 font-semibold tabular-nums text-neutral-600 sm:px-2.5">
                  {index + 1}
                </td>
                <td className="break-words px-1.5 py-2 font-bold text-neutral-900 [overflow-wrap:anywhere] sm:px-2.5">
                  {member.name}
                </td>
                <td className="break-words px-1.5 py-2 text-neutral-700 [overflow-wrap:anywhere] sm:px-2.5">
                  {member.character}
                </td>
                <td className="whitespace-nowrap px-1.5 py-2 text-right font-bold tabular-nums text-neutral-900 sm:px-2.5">
                  {formatTime(member.callTime)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

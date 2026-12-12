import { CalendarDays, Clock, MapPin } from 'lucide-react'
import type { ShootDetails } from '../../types/callSheet'
import { formatLongDate } from '../../utils/dateUtils'
import { formatTime } from '../../utils/timeUtils'
import { normalizeText } from '../../utils/validation'
import { DEFAULT_SHOOT_DAY_LABEL } from '../layout/SettingsModal'
import { BrandLogo } from '../ui/BrandLogo'

interface CallSheetHeaderProps {
  details: ShootDetails
  shootDayLabel?: string
}

export function CallSheetHeader({ details, shootDayLabel }: CallSheetHeaderProps) {
  const formattedDate = formatLongDate(details.date)
  const formattedLocation = normalizeText(details.location)
  const formattedTime = formatTime(details.generalCallTime)
  const ribbonText = shootDayLabel?.trim() || DEFAULT_SHOOT_DAY_LABEL

  return (
    <header>
      <div className="flex flex-col items-center text-center">
        <BrandLogo size={92} variant="ink" className="-my-1 h-20 w-20 sm:h-[92px] sm:w-[92px]" />

        <h2 className="mt-1 font-display text-[1.35rem] font-bold tracking-[0.1em] text-neutral-900 sm:text-[1.9rem] sm:tracking-[0.14em]">
          DAILY CALL SHEET
        </h2>

        {/* Gold ribbon badge flanked by subtle divider lines */}
        <div className="mt-2 flex max-w-full items-center justify-center gap-2 sm:gap-2.5">
          <span aria-hidden="true" className="h-px w-6 shrink-0 bg-neutral-300 sm:w-12" />
          <span
            className="inline-block max-w-full break-words bg-[#f5c518] px-4 py-1 text-[0.64rem] font-extrabold uppercase tracking-[0.14em] text-neutral-950 sm:px-5 sm:text-[0.68rem] sm:tracking-[0.16em]"
            style={{
              clipPath:
                'polygon(0 0, 100% 0, calc(100% - 6px) 50%, 100% 100%, 0 100%, 6px 50%)',
            }}
          >
            {ribbonText}
          </span>
          <span aria-hidden="true" className="h-px w-6 shrink-0 bg-neutral-300 sm:w-12" />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 divide-y divide-neutral-200 border-y border-neutral-200 py-1.5 sm:mt-5 sm:grid-cols-[1.15fr_1.1fr_0.85fr] sm:divide-x sm:divide-y-0 sm:py-3.5">
        <div className="flex items-start gap-2.5 py-2 sm:py-0 sm:pr-3">
          <CalendarDays
            aria-hidden="true"
            size={16}
            className="mt-0.5 shrink-0 text-neutral-700"
          />
          <div className="min-w-0">
            <dt className="text-[0.62rem] font-bold uppercase tracking-[0.13em] text-neutral-500">
              Shoot Date
            </dt>
            <dd className="mt-0.5 break-words text-xs font-bold leading-snug text-neutral-900 [overflow-wrap:anywhere] sm:text-[0.8rem]">
              {formattedDate || <span className="font-normal text-neutral-500">Not set</span>}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5 py-2 sm:px-3.5 sm:py-0">
          <MapPin aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-neutral-700" />
          <div className="min-w-0">
            <dt className="text-[0.62rem] font-bold uppercase tracking-[0.13em] text-neutral-500">
              Location
            </dt>
            <dd className="mt-0.5 break-words text-xs font-bold leading-snug text-neutral-900 [overflow-wrap:anywhere] sm:text-[0.8rem]">
              {formattedLocation || <span className="font-normal text-neutral-500">Not set</span>}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5 py-2 sm:py-0 sm:pl-3.5">
          <Clock aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-neutral-700" />
          <div className="min-w-0">
            <dt className="text-[0.62rem] font-bold uppercase tracking-[0.13em] text-neutral-500">
              General Call
            </dt>
            <dd className="mt-0.5 text-xs font-bold leading-snug text-neutral-900 sm:text-[0.8rem]">
              {formattedTime ? (
                <span className="inline-flex items-baseline gap-2 sm:block">
                  <span className="tabular-nums">{formattedTime}</span>
                  <span className="text-[0.65rem] font-medium text-neutral-500 sm:block">
                    All Crew
                  </span>
                </span>
              ) : (
                <span className="font-normal text-neutral-500">Not set</span>
              )}
            </dd>
          </div>
        </div>
      </dl>
    </header>
  )
}

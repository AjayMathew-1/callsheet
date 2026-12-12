import { CheckCircle2, Plus, Printer, TriangleAlert } from 'lucide-react'
import type { SaveStatus } from '../../types/callSheet'
import { BrandLogo } from '../ui/BrandLogo'
import { Button } from '../ui/Button'

interface AppHeaderProps {
  saveStatus: SaveStatus
  onNewSheet: () => void
}

export function AppHeader({ saveStatus, onNewSheet }: AppHeaderProps) {
  return (
    <header className="no-print relative overflow-hidden border-b border-border bg-[#0e0e12] px-4 py-3.5 sm:px-6 sm:py-5 lg:px-8">
      {/* Subtle warm studio spotlight backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 48% 130% at 56% 15%, rgba(245, 175, 35, 0.18) 0%, rgba(120, 70, 15, 0.07) 48%, transparent 78%)',
        }}
      />

      <div className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-3 sm:gap-4">
        {/* Brand + Title */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <BrandLogo size={42} className="rounded-xl shadow-md lg:hidden" />
          <div className="min-w-0">
            <p className="truncate text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-accent sm:text-[0.7rem] sm:tracking-[0.32em]">
              PAULY JR PICTURES
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-bold leading-tight text-primary-text sm:mt-1 sm:text-4xl">
              Daily Call Sheet
            </h1>
            <p className="mt-0.5 hidden text-xs text-secondary-text sm:block sm:text-sm">
              Create, edit and manage your film shoot schedule
            </p>
          </div>
        </div>

        {/* Single status indicator: top-right beside brand on phones, inline beside actions on sm:+ */}
        <p
          role="status"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium sm:ml-auto sm:min-h-10 sm:gap-2 sm:px-3.5 ${
            saveStatus === 'saved'
              ? 'border-success/25 bg-[#101f18] text-success'
              : 'border-danger/30 bg-danger/10 text-danger'
          }`}
        >
          {saveStatus === 'saved' ? (
            <>
              <CheckCircle2 aria-hidden="true" size={14} className="shrink-0" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <TriangleAlert aria-hidden="true" size={14} className="shrink-0" />
              <span>
                Not saved<span className="hidden sm:inline"> — storage unavailable</span>
              </span>
            </>
          )}
        </p>

        {/* Primary actions: 2 equal 44px buttons on phones, inline pills on sm:+ */}
        <div className="grid basis-full grid-cols-2 gap-2.5 sm:flex sm:basis-auto sm:items-center sm:gap-3">
          <Button
            variant="secondary"
            size="pill"
            onClick={() => window.print()}
            className="w-full bg-[#1b1b21] px-3 sm:w-auto sm:px-4"
          >
            <Printer aria-hidden="true" size={16} className="shrink-0" />
            <span className="truncate">Print / PDF</span>
          </Button>

          <Button
            variant="primary"
            size="pill"
            onClick={onNewSheet}
            className="w-full px-3 sm:w-auto sm:px-4"
          >
            <Plus aria-hidden="true" size={16} strokeWidth={2.5} className="shrink-0" />
            <span className="truncate">New Sheet</span>
          </Button>
        </div>
      </div>
    </header>
  )
}

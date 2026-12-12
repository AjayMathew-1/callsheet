import { Clapperboard, Layers, Settings } from 'lucide-react'
import { BrandLogo } from '../ui/BrandLogo'

export type SidebarPanel = 'sheet' | 'history' | 'settings'

interface AppSidebarProps {
  activePanel: SidebarPanel
  historyCount: number
  onSelectSheet: () => void
  onOpenHistory: () => void
  onOpenSettings: () => void
}

export function AppSidebar({
  activePanel,
  historyCount,
  onSelectSheet,
  onOpenHistory,
  onOpenSettings,
}: AppSidebarProps) {
  const desktopItemClass = (active: boolean) =>
    `flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
      active
        ? 'bg-accent font-semibold text-neutral-950 shadow-md shadow-accent/15'
        : 'text-secondary-text hover:bg-surface-raised hover:text-primary-text'
    }`

  const mobileTabClass = (active: boolean) =>
    `inline-flex min-h-11 touch-manipulation cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors ${
      active
        ? 'bg-accent font-semibold text-neutral-950 shadow-sm'
        : 'bg-surface text-secondary-text hover:bg-surface-raised hover:text-primary-text'
    }`

  return (
    <aside
      aria-label="Workspace navigation"
      className="no-print relative flex shrink-0 flex-col border-b border-border bg-[#0c0c0f] lg:min-h-screen lg:w-56 lg:border-b-0 lg:border-r"
    >
      {/* Mobile & tablet compact 3-tab segmented bar (fits down to 320px with 44px touch targets) */}
      <nav
        aria-label="Quick actions"
        className="grid grid-cols-3 gap-1.5 px-4 py-2 sm:px-6 lg:hidden"
      >
        <button
          type="button"
          onClick={onSelectSheet}
          aria-current={activePanel === 'sheet' ? 'page' : undefined}
          className={mobileTabClass(activePanel === 'sheet')}
        >
          <Clapperboard aria-hidden="true" size={14} className="shrink-0" />
          <span className="truncate">Call Sheet</span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className={mobileTabClass(activePanel === 'history')}
        >
          <Layers aria-hidden="true" size={14} className="shrink-0" />
          <span className="truncate">
            History{historyCount > 0 ? ` (${historyCount})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className={mobileTabClass(activePanel === 'settings')}
        >
          <Settings aria-hidden="true" size={14} className="shrink-0" />
          <span className="truncate">Settings</span>
        </button>
      </nav>

      {/* Desktop full cinema sidebar (1024px+) */}
      <div className="hidden h-full flex-1 flex-col justify-between overflow-hidden p-4 lg:flex">
        <div>
          <div className="mb-6 flex justify-center">
            <BrandLogo
              size={184}
              className="h-44 w-full rounded-2xl object-contain p-2 shadow-lg shadow-black/60"
            />
          </div>

          <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={onSelectSheet}
              aria-current={activePanel === 'sheet' ? 'page' : undefined}
              className={desktopItemClass(activePanel === 'sheet')}
            >
              <Clapperboard aria-hidden="true" size={18} />
              <span>Call Sheet</span>
            </button>

            <button
              type="button"
              onClick={onOpenHistory}
              className={desktopItemClass(activePanel === 'history')}
            >
              <Layers aria-hidden="true" size={18} />
              <span className="flex-1 text-left">History</span>
              {historyCount > 0 && (
                <span className="rounded-full bg-surface-raised px-2 py-0.5 text-xs text-accent">
                  {historyCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className={desktopItemClass(activePanel === 'settings')}
            >
              <Settings aria-hidden="true" size={18} />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Studio spotlight & cinema camera silhouette at bottom-left */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mt-10 h-52 overflow-hidden rounded-xl"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 78% 68%, rgba(245, 180, 50, 0.34) 0%, rgba(180, 100, 20, 0.14) 38%, transparent 72%)',
            }}
          />
          <svg
            viewBox="0 0 180 180"
            className="absolute bottom-0 left-0 h-44 w-44 text-black/85 drop-shadow-[0_0_12px_rgba(245,197,24,0.2)]"
            fill="currentColor"
          >
            <rect x="26" y="46" width="54" height="36" rx="5" />
            <rect x="16" y="34" width="24" height="14" rx="3" />
            <circle cx="42" cy="30" r="13" />
            <circle cx="68" cy="32" r="11" />
            <polygon points="80,52 102,44 102,84 80,76" />
            <rect x="44" y="82" width="20" height="10" rx="2" />
            <line x1="50" y1="92" x2="20" y2="178" stroke="currentColor" strokeWidth="6" />
            <line x1="54" y1="92" x2="54" y2="178" stroke="currentColor" strokeWidth="6" />
            <line x1="58" y1="92" x2="90" y2="178" stroke="currentColor" strokeWidth="6" />
          </svg>
        </div>
      </div>
    </aside>
  )
}

import { useEffect, useState } from 'react'
import { Check, Download, Eye, FlaskConical, Save, Trash2 } from 'lucide-react'
import { AppHeader } from './components/layout/AppHeader'
import { AppSidebar, type SidebarPanel } from './components/layout/AppSidebar'
import { HistoryModal } from './components/layout/HistoryModal'
import { PageContainer } from './components/layout/PageContainer'
import { SettingsModal } from './components/layout/SettingsModal'
import { ShootDetailsForm } from './components/shoot-details/ShootDetailsForm'
import { SceneManager } from './components/scenes/SceneManager'
import { CastManager } from './components/cast/CastManager'
import { CallSheetPreview } from './components/call-sheet/CallSheetPreview'
import { Button } from './components/ui/Button'
import { ConfirmDialog } from './components/ui/ConfirmDialog'
import { useCallSheet } from './hooks/useCallSheet'
import { hasErrors, validateShootDetails } from './utils/validation'

function App() {
  const {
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
  } = useCallSheet()

  const [activeModal, setActiveModal] = useState<'none' | 'history' | 'settings' | 'newSheet'>(
    'none',
  )
  const [validateAttempts, setValidateAttempts] = useState(0)
  const [justSaved, setJustSaved] = useState(false)

  useEffect(() => {
    if (!justSaved) return
    const timer = window.setTimeout(() => setJustSaved(false), 2500)
    return () => window.clearTimeout(timer)
  }, [justSaved])

  const handleSaveCallSheet = () => {
    if (hasErrors(validateShootDetails(callSheet.shootDetails))) {
      setValidateAttempts((count) => count + 1)
      return
    }
    if (saveNow()) {
      setJustSaved(true)
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        document
          .getElementById('call-sheet-document')
          ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  const sidebarPanel: SidebarPanel =
    activeModal === 'history' ? 'history' : activeModal === 'settings' ? 'settings' : 'sheet'

  const handleNewSheetClick = () => {
    if (isEmpty) {
      document.querySelector<HTMLInputElement>('input[type="date"]')?.focus()
      return
    }
    setActiveModal('newSheet')
  }

  return (
    <div className="app-shell flex min-h-screen flex-col bg-background lg:flex-row">
      <AppSidebar
        activePanel={sidebarPanel}
        historyCount={history.length}
        onSelectSheet={() => setActiveModal('none')}
        onOpenHistory={() => setActiveModal('history')}
        onOpenSettings={() => setActiveModal('settings')}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader saveStatus={saveStatus} onNewSheet={handleNewSheetClick} />

        <main className="flex-1">
          <PageContainer className="print-container max-w-[92rem] py-4 sm:py-5 lg:px-7">
          {isEmpty && (
            <div className="no-print mb-4 flex flex-col gap-3 rounded-xl border border-border bg-surface p-3.5 text-sm sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
              <p className="text-xs leading-relaxed text-secondary-text sm:text-sm">
                Start by filling in the shoot day, or load an example to see how a finished call
                sheet looks.
              </p>
              <Button onClick={loadSampleData} size="sm" className="w-full shrink-0 sm:w-auto">
                <FlaskConical aria-hidden="true" size={15} />
                Load sample call sheet
              </Button>
            </div>
          )}

          {hasSampleData && (
            <div className="no-print mb-4 flex flex-col gap-3 rounded-xl border border-accent/35 bg-accent/10 p-3.5 text-sm sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
              <p className="text-xs leading-relaxed sm:text-sm">
                You're viewing <strong className="text-accent">sample data</strong>. Edit or delete
                any entry, or clear all the samples to start your own call sheet.
              </p>
              <Button onClick={removeSampleData} size="sm" className="w-full shrink-0 sm:w-auto">
                <Trash2 aria-hidden="true" size={15} />
                Remove sample entries
              </Button>
            </div>
          )}

          <a
            href="#call-sheet-preview"
            className="no-print mb-4 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-primary-text lg:hidden"
          >
            <Eye aria-hidden="true" size={16} className="text-accent" />
            Jump to call sheet preview
          </a>

          <div className="app-layout grid gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:items-start">
            <div className="no-print flex flex-col gap-4 sm:gap-5">
              <ShootDetailsForm
                details={callSheet.shootDetails}
                validateAttempts={validateAttempts}
                onChange={updateShootDetails}
              />
              <SceneManager
                scenes={sortedScenes}
                onAdd={addScene}
                onUpdate={updateScene}
                onDelete={deleteScene}
              />
              <CastManager
                cast={sortedCast}
                onAdd={addCastMember}
                onUpdate={updateCastMember}
                onDelete={deleteCastMember}
              />
            </div>

            <div
              id="call-sheet-preview"
              className="print-area scroll-mt-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pb-1"
            >
              {/* Visible at first glance at top of the right column on desktop, and right after Cast on mobile */}
              <div className="no-print card mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-secondary-text">
                  Changes autosave in your browser. Tap save to check required fields &amp; review.
                </p>
                <Button
                  variant="primary"
                  onClick={handleSaveCallSheet}
                  className="min-h-12 w-full shrink-0 text-sm sm:min-h-10 sm:w-auto"
                >
                  {justSaved ? (
                    <>
                      <Check aria-hidden="true" size={17} strokeWidth={2.5} />
                      Call Sheet Saved
                    </>
                  ) : (
                    <>
                      <Save aria-hidden="true" size={17} />
                      Save Call Sheet
                    </>
                  )}
                </Button>
              </div>

              <div
                id="call-sheet-document"
                className="no-print mb-3 flex scroll-mt-4 items-center justify-between gap-2 lg:hidden"
              >
                <h2 className="flex items-center gap-2 text-base font-bold text-primary-text">
                  <Eye aria-hidden="true" size={18} className="text-accent" />
                  Call Sheet Preview
                </h2>
                <span className="text-xs text-secondary-text">Updates automatically</span>
              </div>
              <CallSheetPreview
                shootDetails={callSheet.shootDetails}
                scenes={sortedScenes}
                cast={sortedCast}
                shootDayLabel={callSheet.shootDayLabel}
                productionNote={callSheet.productionNote}
              />

              {/* Mobile bottom export action right beneath the preview */}
              <div className="no-print mt-4 lg:hidden">
                <Button
                  variant="secondary"
                  onClick={() => window.print()}
                  className="min-h-12 w-full"
                >
                  <Download aria-hidden="true" size={17} />
                  Download PDF
                </Button>
              </div>
            </div>
          </div>
          </PageContainer>
        </main>
      </div>

      <HistoryModal
        open={activeModal === 'history'}
        history={history}
        onRestore={restoreFromHistory}
        onDelete={deleteFromHistory}
        onClose={() => setActiveModal('none')}
      />

      <SettingsModal
        open={activeModal === 'settings'}
        shootDayLabel={callSheet.shootDayLabel}
        productionNote={callSheet.productionNote}
        onSave={updateSettings}
        onLoadSample={loadSampleData}
        onClose={() => setActiveModal('none')}
      />

      <ConfirmDialog
        open={activeModal === 'newSheet'}
        title="Start a new call sheet?"
        message="Your current call sheet will be archived in History so you can reopen it anytime, and the workspace will be cleared for a new shoot day."
        confirmLabel="Archive & start new"
        onConfirm={() => {
          startNewSheet()
          setActiveModal('none')
        }}
        onCancel={() => setActiveModal('none')}
      />
    </div>
  )
}

export default App

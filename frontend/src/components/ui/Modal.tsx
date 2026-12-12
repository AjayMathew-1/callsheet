import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Modal built on the native <dialog>: the browser provides the focus trap,
 * Escape-to-close, inert background and focus restoration.
 * Constrained to `100dvh` with internal scrolling so buttons stay reachable
 * above the mobile virtual keyboard on small phones.
 */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      const target =
        dialog.querySelector<HTMLElement>('[data-autofocus]') ??
        dialog.querySelector<HTMLElement>('input')
      target?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-xl border border-border bg-surface p-0 text-primary-text shadow-2xl backdrop:bg-black/75 sm:w-[calc(100%-2rem)]"
    >
      {open && (
        <div className="p-4 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3 sm:mb-5">
            <h2 id={titleId} className="font-display text-2xl font-semibold leading-tight">
              {title}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close dialog"
              onClick={onClose}
              className="-mr-2 -mt-1.5 shrink-0"
            >
              <X aria-hidden="true" size={20} />
            </Button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

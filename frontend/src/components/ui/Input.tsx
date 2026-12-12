import { useId, type InputHTMLAttributes } from 'react'
import type { LucideIcon } from 'lucide-react'

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  error?: string
  hint?: string
  icon?: LucideIcon
}

/**
 * Labelled input with optional leading icon and accessible error/hint wiring.
 * Uses 16px (`text-base`) on phones to prevent iOS Safari viewport auto-zoom,
 * and `block w-full min-w-0 max-w-full` so native date/time pickers never overflow.
 */
export function Input({
  label,
  error,
  hint,
  icon: Icon,
  className = '',
  required,
  ...rest
}: InputProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const showHint = Boolean(hint) && !error
  const describedBy = error ? errorId : showHint ? hintId : undefined

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-secondary-text sm:text-[0.8rem]">
        {label}
        {required && (
          <span aria-hidden="true" className="text-danger">
            {' '}
            *
          </span>
        )}
      </label>
      <div className="relative flex min-w-0 items-center">
        {Icon && (
          <Icon
            aria-hidden="true"
            size={16}
            className="pointer-events-none absolute left-3.5 text-secondary-text"
          />
        )}
        <input
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`block min-h-12 w-full min-w-0 max-w-full rounded-lg border bg-[#18181d] ${
            Icon ? 'pl-10 pr-3' : 'px-3.5'
          } text-base text-primary-text placeholder:text-secondary-text/60 sm:min-h-11 sm:text-sm ${
            error ? 'border-danger' : 'border-border hover:border-secondary-text/40'
          } ${className}`}
          {...rest}
        />
      </div>
      {showHint && (
        <p id={hintId} className="text-xs text-secondary-text/80">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

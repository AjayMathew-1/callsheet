import { useEffect, useRef } from 'react'

/**
 * Moves keyboard focus to the first field marked `aria-invalid` after each
 * submit attempt, so keyboard and screen-reader users land on the problem.
 * `attempt` is a counter the form increments on every submit; the effect runs
 * after the re-render that applied the new error state.
 */
export function useFocusFirstInvalid(attempt: number) {
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (attempt === 0) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  return formRef
}

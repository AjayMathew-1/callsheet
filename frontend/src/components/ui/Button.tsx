import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerGhost'
type Size = 'sm' | 'md' | 'pill' | 'icon' | 'iconSm'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** `icon` / `iconSm` are square icon-only buttons — always pass an `aria-label`. */
  size?: Size
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent-strong text-neutral-950 font-semibold hover:bg-accent-strong-hover shadow-sm',
  secondary:
    'border border-border bg-surface-raised text-primary-text hover:border-secondary-text/60',
  ghost: 'text-secondary-text hover:bg-surface-raised hover:text-primary-text',
  danger: 'bg-danger text-white font-semibold hover:bg-danger/85',
  dangerGhost: 'text-danger/85 hover:bg-danger/15 hover:text-danger',
}

/*
 * Every size guarantees at least a 44px (`min-h-11` / `h-11 w-11`) touch target
 * on phones and tablets, tightening slightly only on desktop (`lg:`) pointers.
 */
const SIZES: Record<Size, string> = {
  sm: 'min-h-11 rounded-lg px-3.5 text-xs lg:min-h-9',
  md: 'min-h-11 rounded-lg px-4 text-sm lg:min-h-10',
  pill: 'min-h-11 rounded-full px-4 text-sm lg:min-h-10',
  icon: 'h-11 w-11 rounded-lg lg:h-10 lg:w-10',
  iconSm: 'h-11 w-11 rounded-lg lg:h-9 lg:w-9 lg:rounded-md',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex touch-manipulation cursor-pointer items-center justify-center gap-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    />
  )
}

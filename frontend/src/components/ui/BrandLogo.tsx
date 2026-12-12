import { useState } from 'react'
import { Clapperboard } from 'lucide-react'

interface BrandLogoProps {
  /** Rendered width and height in px. */
  size: number
  /**
   * `tile` shows the full yellow brand square (used in the dark sidebar).
   * `ink` extracts the black silhouette & script lettering onto white paper.
   */
  variant?: 'tile' | 'ink'
  className?: string
}

const LOGO_SRC = '/images.jfif'

/** The PAULY JR PICTURES brand mark with automatic fallback if the image cannot load. */
export function BrandLogo({ size, variant = 'tile', className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        role="img"
        aria-label="Pauly Jr Pictures logo"
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-xl ${
          variant === 'tile'
            ? 'bg-accent text-neutral-950'
            : 'border border-neutral-300 bg-neutral-100 text-neutral-900'
        } ${className}`}
      >
        <Clapperboard aria-hidden="true" size={Math.round(size * 0.45)} />
      </div>
    )
  }

  return (
    <img
      src={LOGO_SRC}
      alt="Pauly Jr Pictures logo"
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain ${
        variant === 'tile' ? 'rounded-2xl bg-[#fed105]' : 'brand-logo-ink'
      } ${className}`}
    />
  )
}

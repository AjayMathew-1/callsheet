import type { ReactNode } from 'react'

interface PageContainerProps {
  children: ReactNode
  className?: string
}

/** Centres content and applies the page's horizontal gutters. */
export function PageContainer({ children, className = '' }: PageContainerProps) {
  return (
    <div className={`mx-auto w-full max-w-[90rem] px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  )
}

import type { ReactNode } from 'react'

export function Main({ children }: { children: ReactNode }) {
  return (
    <main id="content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
      {children}
    </main>
  )
}

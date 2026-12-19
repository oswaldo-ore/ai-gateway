import type { ReactNode } from 'react'
import { Separator } from '../ui/separator.js'
import { SidebarTrigger } from '../ui/sidebar.js'

export function Header({ children }: { children: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 min-w-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
      <SidebarTrigger />
      <Separator />
      <span className="truncate text-sm font-medium">{children}</span>
    </header>
  )
}

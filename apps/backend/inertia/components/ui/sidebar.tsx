import { Slot } from '@radix-ui/react-slot'
import { PanelLeft } from 'lucide-react'
import { createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react'
import { useIsMobile } from '../../hooks/use-mobile.js'
import { Button } from './button.js'
import { Sheet, SheetContent, SheetTrigger } from './sheet.js'
import { TooltipProvider } from './tooltip.js'

type SidebarState = {
  expanded: boolean
  isMobile: boolean
  toggle: () => void
  closeMobile: () => void
}

const SidebarContext = createContext<SidebarState | null>(null)

export function useSidebar() {
  const sidebar = useContext(SidebarContext)
  if (!sidebar) throw new Error('Sidebar components require SidebarProvider')
  return sidebar
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile()
  const [expanded, setExpanded] = useState(true)
  const [openMobile, setOpenMobile] = useState(false)

  return (
    <SidebarContext.Provider
      value={{
        expanded,
        isMobile,
        toggle: () => setExpanded((open) => !open),
        closeMobile: () => setOpenMobile(false),
      }}
    >
      <TooltipProvider delayDuration={200}>
        <Sheet open={isMobile && openMobile} onOpenChange={setOpenMobile}>
          <div className="flex min-h-svh w-full bg-background text-foreground">{children}</div>
        </Sheet>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

export function Sidebar({ children }: { children: ReactNode }) {
  const { expanded, isMobile } = useSidebar()

  if (isMobile) return <SheetContent>{children}</SheetContent>

  return (
    <aside
      id="admin-sidebar"
      data-state={expanded ? 'expanded' : 'collapsed'}
      className="group/sidebar sticky top-0 flex h-svh w-64 shrink-0 flex-col border-e border-border bg-sidebar text-sidebar-foreground motion-safe:transition-[width] data-[state=collapsed]:w-16"
    >
      {children}
    </aside>
  )
}

export function SidebarInset({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-1 flex-col">{children}</div>
}

export function SidebarTrigger() {
  const { expanded, isMobile, toggle } = useSidebar()
  const icon = <PanelLeft aria-hidden="true" className="size-4" />

  if (isMobile) {
    return (
      <SheetTrigger asChild>
        <Button aria-label="Open navigation" className="size-9">
          {icon}
        </Button>
      </SheetTrigger>
    )
  }

  return (
    <Button
      aria-controls="admin-sidebar"
      aria-expanded={expanded}
      aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
      onClick={toggle}
      className="size-9"
    >
      {icon}
    </Button>
  )
}

export function SidebarRail() {
  const { expanded, isMobile, toggle } = useSidebar()
  if (isMobile) return null

  return (
    <button
      type="button"
      tabIndex={-1}
      title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
      aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
      aria-controls="admin-sidebar"
      aria-expanded={expanded}
      onClick={toggle}
      className="absolute inset-y-0 -end-2 z-10 w-4 cursor-col-resize after:absolute after:inset-y-0 after:inset-s-1/2 after:w-px hover:after:bg-ring"
    />
  )
}

export function SidebarMenuButton({
  asChild = false,
  className = '',
  ...props
}: ComponentProps<'button'> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button'

  return (
    <Component
      className={`flex min-h-10 w-full min-w-0 items-center gap-2 rounded-md px-2 text-start text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium data-[state=open]:bg-sidebar-accent group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0 [&>svg]:size-4 [&>svg]:shrink-0 ${className}`}
      {...props}
    />
  )
}

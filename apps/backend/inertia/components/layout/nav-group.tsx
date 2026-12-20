import { Link } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'
import { LayoutDashboard } from 'lucide-react'
import { SidebarMenuButton, useSidebar } from '../ui/sidebar.js'
import { Tooltip } from '../ui/tooltip.js'

export function NavGroup() {
  const { expanded, isMobile, closeMobile } = useSidebar()
  const active = usePage().component === 'admin/dashboard'
  const link = (
    <SidebarMenuButton asChild>
      <Link
        href="/admin"
        aria-label="Dashboard"
        aria-current={active ? 'page' : undefined}
        onClick={closeMobile}
      >
        <LayoutDashboard aria-hidden="true" />
        <span className="truncate group-data-[state=collapsed]/sidebar:hidden">Dashboard</span>
      </Link>
    </SidebarMenuButton>
  )

  return (
    <nav aria-label="Administration">
      <p className="px-2 py-2 text-xs font-medium text-muted-foreground group-data-[state=collapsed]/sidebar:sr-only">
        Administration
      </p>
      <ul>
        <li>{!expanded && !isMobile ? <Tooltip label="Dashboard">{link}</Tooltip> : link}</li>
      </ul>
    </nav>
  )
}

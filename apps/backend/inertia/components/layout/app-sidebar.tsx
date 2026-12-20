import { Link } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'
import { FolderKanban, Gauge, KeyRound, SlidersHorizontal } from 'lucide-react'
import { Sidebar, SidebarMenuButton, SidebarRail, useSidebar } from '../ui/sidebar.js'
import { Tooltip } from '../ui/tooltip.js'
import { NavGroup } from './nav-group.js'
import { NavUser } from './nav-user.js'

export function AppSidebar({ name }: { name: string | null }) {
  const { url } = usePage()
  const { expanded, isMobile, closeMobile } = useSidebar()
  const path = url.split(/[?#]/, 1)[0]
  const links = [
    { title: 'Projects', href: '/admin/projects', icon: FolderKanban },
    { title: 'Agent Configuration', href: '/admin/agent-configuration', icon: SlidersHorizontal },
    { title: 'Integration Tokens', href: '/admin/integration-tokens', icon: KeyRound },
  ]

  return (
    <Sidebar>
      <div className="flex h-16 shrink-0 items-center gap-2 px-3 pe-14 group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0 md:pe-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
          <Gauge aria-hidden="true" className="size-4" />
        </span>
        <span className="truncate text-sm font-semibold group-data-[state=collapsed]/sidebar:hidden">
          AI Gateway
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
        <NavGroup />
        <nav aria-label="Project administration">
          <ul>
            {links.map(({ title, href, icon: Icon }) => {
              const active = path === href || path.startsWith(`${href}/`)
              const link = (
                <SidebarMenuButton asChild>
                  <Link
                    href={href}
                    aria-label={title}
                    aria-current={active ? 'page' : undefined}
                    onClick={closeMobile}
                  >
                    <Icon aria-hidden="true" />
                    <span className="truncate group-data-[state=collapsed]/sidebar:hidden">
                      {title}
                    </span>
                  </Link>
                </SidebarMenuButton>
              )
              return (
                <li key={href}>
                  {!expanded && !isMobile ? <Tooltip label={title}>{link}</Tooltip> : link}
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border p-2">
        <NavUser name={name} />
      </div>
      <SidebarRail />
    </Sidebar>
  )
}

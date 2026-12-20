import { Link, usePage } from '@inertiajs/react'
import { FolderKanban, Gauge } from 'lucide-react'
import { Sidebar, SidebarMenuButton, SidebarRail, useSidebar } from '../ui/sidebar.js'
import { Tooltip } from '../ui/tooltip.js'
import { NavUser } from './nav-user.js'

export function AppSidebar({ name }: { name: string | null }) {
  const { url } = usePage()
  const { expanded, isMobile, closeMobile } = useSidebar()
  const path = url.split(/[?#]/, 1)[0]
  const projects = '/admin/projects'
  const active = path === projects || path.startsWith(`${projects}/`)
  const projectsLink = (
    <SidebarMenuButton asChild>
      <Link
        href={projects}
        aria-label="Projects"
        aria-current={active ? 'page' : undefined}
        onClick={closeMobile}
      >
        <FolderKanban aria-hidden="true" />
        <span className="truncate group-data-[state=collapsed]/sidebar:hidden">Projects</span>
      </Link>
    </SidebarMenuButton>
  )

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
        <nav aria-label="Project administration">
          <ul>
            <li>
              {!expanded && !isMobile ? (
                <Tooltip label="Projects">{projectsLink}</Tooltip>
              ) : (
                projectsLink
              )}
            </li>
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

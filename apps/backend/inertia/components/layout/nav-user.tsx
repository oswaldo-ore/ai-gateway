import { router, usePage } from '@inertiajs/react'
import { ChevronsUpDown, LogOut } from 'lucide-react'
import { getDisplayNameInitials } from '../../lib/utils.js'
import { Avatar } from '../ui/avatar.js'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu.js'
import { SidebarMenuButton, useSidebar } from '../ui/sidebar.js'

export function NavUser({ name }: { name: string | null }) {
  const { csrfToken } = usePage<{ csrfToken: string }>().props
  const { isMobile } = useSidebar()
  const displayName = name?.trim() || 'Administrator'

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton type="button" aria-label={`Account menu for ${displayName}`}>
          <Avatar initials={getDisplayNameInitials(displayName)} />
          <span className="min-w-0 flex-1 truncate font-medium group-data-[state=collapsed]/sidebar:hidden">
            {displayName}
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            className="group-data-[state=collapsed]/sidebar:hidden"
          />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isMobile ? 'top' : 'right'} align="end">
        <DropdownMenuItem onSelect={() => router.post('/admin/logout', { _csrf: csrfToken })}>
          <LogOut aria-hidden="true" className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

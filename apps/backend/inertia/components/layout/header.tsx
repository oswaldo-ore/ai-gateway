import { Check, Monitor, Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTheme } from '../../theme-provider.js'
import { Button } from '../ui/button.js'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu.js'
import { Separator } from '../ui/separator.js'
import { SidebarTrigger } from '../ui/sidebar.js'

export function Header({ children }: { children: ReactNode }) {
  const { theme, setTheme } = useTheme()
  const ThemeIcon = theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun

  return (
    <header className="sticky top-0 z-20 flex h-16 min-w-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
      <SidebarTrigger />
      <Separator />
      <span className="truncate text-sm font-medium">{children}</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-label={`Color theme: ${theme}`} className="ms-auto size-9">
            <ThemeIcon aria-hidden="true" className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(['light', 'dark', 'system'] as const).map((mode) => (
            <DropdownMenuItem
              key={mode}
              role="menuitemradio"
              aria-checked={theme === mode}
              onSelect={() => setTheme(mode)}
            >
              <span className="capitalize">{mode}</span>
              {theme === mode && <Check aria-hidden="true" className="ms-auto size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}

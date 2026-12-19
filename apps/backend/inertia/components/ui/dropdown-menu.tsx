import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import type { ComponentProps } from 'react'

export const DropdownMenu = RadixMenu.Root
export const DropdownMenuTrigger = RadixMenu.Trigger

export function DropdownMenuContent(props: ComponentProps<typeof RadixMenu.Content>) {
  return (
    <RadixMenu.Portal>
      <RadixMenu.Content
        sideOffset={6}
        collisionPadding={8}
        className="z-60 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
        {...props}
      />
    </RadixMenu.Portal>
  )
}

export function DropdownMenuItem(props: ComponentProps<typeof RadixMenu.Item>) {
  return (
    <RadixMenu.Item
      className="flex cursor-default items-center gap-2 rounded-md px-2 py-2 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
      {...props}
    />
  )
}

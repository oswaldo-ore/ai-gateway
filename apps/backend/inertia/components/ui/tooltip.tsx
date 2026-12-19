import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ReactElement } from 'react'

export const TooltipProvider = RadixTooltip.Provider

export function Tooltip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side="right"
          sideOffset={8}
          className="z-50 rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground"
        >
          {label}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  )
}

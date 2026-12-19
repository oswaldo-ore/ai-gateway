import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './button.js'

export const Sheet = Dialog.Root
export const SheetTrigger = Dialog.Trigger

export function SheetContent({ children }: { children: ReactNode }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
      <Dialog.Content className="fixed inset-y-0 start-0 z-50 flex w-72 max-w-[calc(100vw-3rem)] flex-col border-e border-border bg-sidebar text-sidebar-foreground shadow-lg">
        <Dialog.Title className="sr-only">Administration navigation</Dialog.Title>
        <Dialog.Description className="sr-only">
          Navigate or sign out of AI Gateway.
        </Dialog.Description>
        <Dialog.Close asChild>
          <Button aria-label="Close navigation" className="absolute end-3 top-3 size-9">
            <X aria-hidden="true" className="size-4" />
          </Button>
        </Dialog.Close>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}

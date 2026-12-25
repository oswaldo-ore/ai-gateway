import type { ComponentProps } from 'react'

export function Input(props: ComponentProps<'input'>) {
  return (
    <input
      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring aria-invalid:border-destructive"
      {...props}
    />
  )
}

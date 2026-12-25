import type { ComponentProps } from 'react'

export function Textarea(props: ComponentProps<'textarea'>) {
  return (
    <textarea
      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring aria-invalid:border-destructive"
      {...props}
    />
  )
}

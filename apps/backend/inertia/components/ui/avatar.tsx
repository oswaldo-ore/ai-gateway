export function Avatar({ initials }: { initials: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-xs font-semibold"
    >
      {initials}
    </span>
  )
}

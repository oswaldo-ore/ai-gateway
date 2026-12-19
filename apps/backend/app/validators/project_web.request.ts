import { ValidationError } from '@vinejs/vine'

export function rejectProjectWebNul(input: Record<string, unknown>): void {
  // JSON bodies and encoded queries can carry NUL, which the text transport cannot accept.
  for (const [field, value] of Object.entries(input)) {
    if (typeof value === 'string' && value.includes('\0')) {
      throw new ValidationError([
        { field, rule: 'nul', message: 'NUL characters are not accepted.' },
      ])
    }
  }
}

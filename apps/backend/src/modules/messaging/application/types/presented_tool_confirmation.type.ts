import type { DateTime } from 'luxon'

export type PresentedToolConfirmation = Readonly<{
  operationFingerprint: string
  presentedAt: DateTime
}>

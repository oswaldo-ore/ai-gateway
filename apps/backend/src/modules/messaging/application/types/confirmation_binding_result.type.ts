import type { MessageConfirmationStatus } from '../enums/message_confirmation_status.enum.js'
import type { BoundConfirmationCandidate } from './process_message_outcome.type.js'

export type ConfirmationBindingResult =
  | Readonly<{ status: 'bound'; candidate: BoundConfirmationCandidate }>
  | Readonly<{ status: MessageConfirmationStatus.STALE }>
  | Readonly<{ status: MessageConfirmationStatus.EXPIRED }>
  | Readonly<{ status: MessageConfirmationStatus.UNAVAILABLE }>
  | Readonly<{ status: MessageConfirmationStatus.MISMATCH }>

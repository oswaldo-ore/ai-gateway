import type { DateTime } from 'luxon'
import type { AgentReplyDto } from '../../../ai/api.js'
import type { ToolExecutionProposalDto } from '../../../mcp/api.js'
import type { MessageConfirmationStatus } from '../enums/message_confirmation_status.enum.js'
import type { ProcessMessageClaimFailure } from './inbound_claim.type.js'

export type BoundConfirmationCandidate = Readonly<{
  proposal: ToolExecutionProposalDto
  expectedFingerprint: string
  operationFingerprint: string
  expiresAt: DateTime
}>

export type ProcessMessageOutcome =
  | AgentReplyDto
  | ProcessMessageClaimFailure
  | Readonly<{
      status: MessageConfirmationStatus.PRESENTED
      operationFingerprint: string
    }>
  | Readonly<{
      status: MessageConfirmationStatus.CANDIDATE
      proposal: ToolExecutionProposalDto
      expectedFingerprint: string
    }>
  | Readonly<{
      status: MessageConfirmationStatus.CANCELLED
      operationFingerprint: string
    }>
  | Readonly<{
      status:
        | MessageConfirmationStatus.AMBIGUOUS
        | MessageConfirmationStatus.STALE
        | MessageConfirmationStatus.EXPIRED
        | MessageConfirmationStatus.UNAVAILABLE
        | MessageConfirmationStatus.MISMATCH
        | MessageConfirmationStatus.DECLINE_FAILED
        | MessageConfirmationStatus.CHANGED_INTENT_FAILED
    }>

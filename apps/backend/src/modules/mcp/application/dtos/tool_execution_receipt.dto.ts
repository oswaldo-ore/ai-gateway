import type { ReceiptState } from '../enums/receipt_state.enum.js'
import type { ToolExecutionOutcomeDto } from './tool_execution_outcome.dto.js'

export type ToolExecutionReceiptDto = Readonly<{
  id: string
  projectId: string
  conversationId: string
  runId: string
  toolCallId: string
  proposalFingerprint: string
  expiresAt: import('luxon').DateTime
  state: ReceiptState
  result: ToolExecutionOutcomeDto | null
}>

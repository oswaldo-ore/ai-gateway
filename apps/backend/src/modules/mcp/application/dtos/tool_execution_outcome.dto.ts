import type { ReceiptState } from '../enums/receipt_state.enum.js'

export type ToolExecutionOutcomeDto = Readonly<{
  outcome: ReceiptState.SUCCEEDED | ReceiptState.FAILED
  receipt: string
}>

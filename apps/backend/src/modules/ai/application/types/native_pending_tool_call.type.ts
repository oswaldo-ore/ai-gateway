import type { McpJsonObject } from '../../../projects/api.js'

export type NativePendingToolCall = Readonly<{
  runId: string
  toolCallId: string
  toolName: string
  args: McpJsonObject
}>

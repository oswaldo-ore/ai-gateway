import type { McpJsonObject } from '../../../projects/api.js'
import type { AgentReplyStatus } from '../enums/agent_reply_status.enum.js'

export type AgentReplyDto =
  | Readonly<{ status: AgentReplyStatus.TEXT; text: string }>
  | Readonly<{
      status: AgentReplyStatus.PROPOSAL
      runId: string
      toolCallId: string
      toolName: string
      args: McpJsonObject
      inputSchema: McpJsonObject
      endpointFingerprint: string
    }>
  | Readonly<{
      status: Exclude<AgentReplyStatus, AgentReplyStatus.TEXT | AgentReplyStatus.PROPOSAL>
    }>

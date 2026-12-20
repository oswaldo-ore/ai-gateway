import type { McpJsonObject } from '../../../projects/api.js'

export type AgentReplyDto =
  | Readonly<{ status: 'text'; text: string }>
  | Readonly<{
      status: 'proposal'
      runId: string
      toolCallId: string
      toolName: string
      args: McpJsonObject
      inputSchema: McpJsonObject
      endpointFingerprint: string
    }>
  | Readonly<{
      status:
        | 'projectUnavailable'
        | 'discoveryUnavailable'
        | 'generationUnavailable'
        | 'scopeUnavailable'
        | 'pending'
    }>

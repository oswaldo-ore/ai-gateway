import type { DiscoveredMcpToolDto, McpJsonObject, McpJsonValue } from '../../../projects/api.js'
import type { AgentConversationScopeDto } from '../dtos/agent_conversation_scope.dto.js'
import type { DateTime } from 'luxon'

export type AgentApprovalGrant = Readonly<{
  runId: string
  toolCallId: string
  expectedFingerprint: string
  expiresAt: DateTime
}>

export type AgentToolDispatchInput = Readonly<{
  scope: AgentConversationScopeDto
  tool: DiscoveredMcpToolDto
  endpointFingerprint: string
  runId: string
  toolCallId: string
  arguments: McpJsonObject
  approvalGrant?: AgentApprovalGrant
}>

export type AgentToolDispatchResult = McpJsonValue

import { inject } from '@adonisjs/core'
import { DateTime } from 'luxon'
import { AgentToolDispatchContract, type AgentToolDispatchInput } from '../../../ai/api.js'
import type { McpJsonValue } from '../../../projects/api.js'
import { ToolExecutionProposalDto } from '../../application/dtos/tool_execution_proposal.dto.js'
import { ExecuteMcpToolAction } from '../../application/actions/execute_mcp_tool.action.js'
import { ToolExecutionRepository } from '../repositories/tool_execution.repository.js'
import type { ToolDispatchAuthorization } from '../../application/types/tool_dispatch_authorization.type.js'

const directReceiptLifetimeMs = 2 * 60 * 1000

@inject()
export class GatewayAgentToolDispatchAdapter extends AgentToolDispatchContract {
  constructor(
    private readonly executeTool: ExecuteMcpToolAction,
    private readonly receipts: ToolExecutionRepository
  ) {
    super()
  }

  async runStatus(
    projectId: string,
    conversationId: string,
    runId: string
  ): Promise<'runnable' | 'limit' | 'uncertain'> {
    if (await this.receipts.hasUncertainDispatch(projectId, conversationId, runId)) {
      return 'uncertain'
    }
    return (await this.receipts.hasReachedLimit(projectId, conversationId, runId))
      ? 'limit'
      : 'runnable'
  }

  async dispatch(input: AgentToolDispatchInput): Promise<McpJsonValue> {
    const expiresAt =
      input.approvalGrant?.expiresAt ??
      DateTime.utc().plus({ milliseconds: directReceiptLifetimeMs })
    const proposal = await ToolExecutionProposalDto.from({
      projectId: input.scope.projectId,
      conversationId: input.scope.conversationId,
      actorId: input.scope.channelIdentityId,
      runId: input.runId,
      toolCallId: input.toolCallId,
      toolName: input.tool.name,
      arguments: input.arguments,
      schema: input.tool.inputSchema,
      endpointFingerprint: input.endpointFingerprint,
      expiresAt,
    })
    const authorization: ToolDispatchAuthorization = input.approvalGrant
      ? { kind: 'confirmed', tool: input.tool, grant: input.approvalGrant }
      : { kind: 'direct_read', tool: input.tool }
    return this.executeTool.execute(proposal, authorization)
  }
}

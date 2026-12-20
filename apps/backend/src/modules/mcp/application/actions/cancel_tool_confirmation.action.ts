import { inject } from '@adonisjs/core'
import { AgentProposalContract } from '../../../ai/api.js'
import { ToolExecutionRepository } from '../../infrastructure/repositories/tool_execution.repository.js'
import type { CancelToolConfirmationDto } from '../dtos/cancel_tool_confirmation.dto.js'

@inject()
export class CancelToolConfirmationAction {
  constructor(
    private readonly agent: AgentProposalContract,
    private readonly receipts: ToolExecutionRepository
  ) {}

  async execute(input: CancelToolConfirmationDto): Promise<boolean> {
    const scope = {
      projectId: input.projectId,
      channelIdentityId: input.channelIdentityId,
      conversationId: input.conversationId,
      threadKey: input.threadKey,
    }
    const pending = await this.agent.pending(scope)
    if (!pending || pending.runId !== input.runId || pending.toolCallId !== input.toolCallId) {
      return false
    }
    if (
      await this.receipts.find(input.projectId, input.conversationId, input.runId, input.toolCallId)
    ) {
      return false
    }
    return this.agent.decline(scope, pending)
  }
}

import { inject } from '@adonisjs/core'
import { DateTime } from 'luxon'
import type { NativePendingToolCall } from '../../../ai/api.js'
import {
  GetProjectAction,
  GetProjectDto,
  DiscoverProjectMcpToolsAction,
} from '../../../projects/api.js'
import type { ProcessMessageDto } from '../dtos/process_message.dto.js'
import { MessageConfirmationStatus } from '../enums/message_confirmation_status.enum.js'
import type { ConfirmationBindingResult } from '../types/confirmation_binding_result.type.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'
import { ProposalFingerprintService, ToolExecutionProposalDto } from '../../../mcp/api.js'

@inject()
export class ResolveConfirmationBindingAction {
  constructor(
    private readonly messages: MessageRepository,
    private readonly projects: GetProjectAction,
    private readonly discovery: DiscoverProjectMcpToolsAction,
    private readonly fingerprints: ProposalFingerprintService
  ) {}

  async execute(
    dto: ProcessMessageDto,
    pending: NativePendingToolCall
  ): Promise<ConfirmationBindingResult> {
    const providerMessageId = dto.replyToProviderMessageId
    if (!providerMessageId) return { status: MessageConfirmationStatus.STALE }

    const presented = await this.messages.findPresentedConfirmation(
      dto.projectId,
      dto.conversationId,
      providerMessageId
    )
    if (
      !presented ||
      !DateTime.isDateTime(presented.presentedAt) ||
      !presented.presentedAt.isValid
    ) {
      return { status: MessageConfirmationStatus.STALE }
    }
    const now = DateTime.utc()
    const expiresAt = presented.presentedAt.plus({ minutes: 10 })
    if (presented.presentedAt > now) return { status: MessageConfirmationStatus.STALE }
    if (expiresAt <= now) return { status: MessageConfirmationStatus.EXPIRED }

    const proposal = await this.buildCurrentProposal(dto, pending, expiresAt)
    if (!proposal) return { status: MessageConfirmationStatus.UNAVAILABLE }

    const operationFingerprint = this.fingerprints.operationFingerprint(proposal)
    if (!operationFingerprint || operationFingerprint !== presented.operationFingerprint) {
      return { status: MessageConfirmationStatus.MISMATCH }
    }
    const expectedFingerprint = this.fingerprints.fingerprint(proposal)
    if (!expectedFingerprint) return { status: MessageConfirmationStatus.UNAVAILABLE }
    return {
      status: 'bound',
      candidate: { proposal, expectedFingerprint, operationFingerprint, expiresAt },
    }
  }

  private async buildCurrentProposal(
    dto: ProcessMessageDto,
    pending: NativePendingToolCall,
    expiresAt: DateTime
  ): Promise<ToolExecutionProposalDto | null> {
    const getProject = await GetProjectDto.from({ id: dto.projectId })
    const [project, discovery] = await Promise.all([
      this.projects.execute(getProject),
      this.discovery.execute(getProject),
    ])
    if (!project?.isActive || project.mcpEndpoint === null || discovery.status !== 'ok') return null
    const endpointFingerprint = this.fingerprints.endpointFingerprint(project.mcpEndpoint)
    if (!endpointFingerprint || discovery.endpointFingerprint !== endpointFingerprint) return null
    const tool = discovery.tools.find(({ name }) => name === pending.toolName)
    if (!tool || tool.annotations?.readOnlyHint === true) return null
    return ToolExecutionProposalDto.from({
      projectId: dto.projectId,
      conversationId: dto.conversationId,
      actorId: dto.identityId,
      runId: pending.runId,
      toolCallId: pending.toolCallId,
      toolName: pending.toolName,
      arguments: pending.args,
      schema: tool.inputSchema,
      endpointFingerprint,
      expiresAt,
    })
  }
}

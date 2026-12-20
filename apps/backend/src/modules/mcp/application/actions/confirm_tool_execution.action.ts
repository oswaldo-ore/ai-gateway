import { inject } from '@adonisjs/core'
import { DateTime } from 'luxon'
import { ApproveAgentProposalContract, AgentProposalContract } from '../../../ai/api.js'
import type {
  AgentApprovalTurn,
  AgentConversationScopeDto,
  AgentReplyDto,
  NativePendingToolCall,
} from '../../../ai/api.js'
import {
  DiscoverProjectMcpToolsAction,
  GetProjectAction,
  GetProjectDto,
} from '../../../projects/api.js'
import type { DiscoveredMcpToolDto, McpJsonObject } from '../../../projects/api.js'
import type { ConfirmToolExecutionDto } from '../dtos/confirm_tool_execution.dto.js'
import type { ToolExecutionProposalDto } from '../dtos/tool_execution_proposal.dto.js'
import { McpToolTransportContract } from '../contracts/mcp_tool_transport.contract.js'
import { ToolExecutionRepository } from '../../infrastructure/repositories/tool_execution.repository.js'
import { ProposalFingerprintService } from '../services/proposal_fingerprint.service.js'
import { JsonHelper } from '../helpers/json.helper.js'

@inject()
export class ConfirmToolExecutionAction {
  constructor(
    private readonly projects: GetProjectAction,
    private readonly discovery: DiscoverProjectMcpToolsAction,
    private readonly proposals: AgentProposalContract,
    private readonly approval: ApproveAgentProposalContract,
    private readonly receipts: ToolExecutionRepository,
    private readonly transport: McpToolTransportContract,
    private readonly fingerprints: ProposalFingerprintService
  ) {}

  async execute(
    input: ConfirmToolExecutionDto,
    proposal: ToolExecutionProposalDto
  ): Promise<AgentReplyDto | null> {
    const scope = this.scope(input, proposal)
    const pending = await this.proposals.pending(scope)
    if (!pending || !this.matchesPending(proposal, pending) || !this.isUnexpired(proposal)) {
      return null
    }
    if (
      await this.receipts.find(
        proposal.projectId,
        proposal.conversationId,
        proposal.runId,
        proposal.toolCallId
      )
    ) {
      return null
    }
    const approvalTurn = await this.approvalTurn(input, proposal, scope, pending)
    return approvalTurn ? this.approval.approve(approvalTurn) : null
  }

  private scope(
    input: ConfirmToolExecutionDto,
    proposal: ToolExecutionProposalDto
  ): AgentConversationScopeDto {
    return {
      projectId: proposal.projectId,
      channelIdentityId: proposal.actorId,
      conversationId: proposal.conversationId,
      threadKey: input.threadKey,
    }
  }

  private isUnexpired(proposal: ToolExecutionProposalDto): boolean {
    return Boolean(proposal.expiresAt?.isValid && proposal.expiresAt > DateTime.utc())
  }

  private async approvalTurn(
    input: ConfirmToolExecutionDto,
    proposal: ToolExecutionProposalDto,
    scope: AgentConversationScopeDto,
    pending: NativePendingToolCall
  ): Promise<AgentApprovalTurn | null> {
    const expiresAt = proposal.expiresAt
    if (!expiresAt?.isValid || expiresAt <= DateTime.utc()) return null
    const projectQuery = await GetProjectDto.from({ id: proposal.projectId })
    const [project, catalog] = await Promise.all([
      this.projects.execute(projectQuery),
      this.discovery.execute(projectQuery),
    ])
    if (!project?.isActive || project.mcpEndpoint === null || catalog.status !== 'ok') return null
    const endpointFingerprint = this.fingerprints.endpointFingerprint(project.mcpEndpoint)
    if (
      !endpointFingerprint ||
      endpointFingerprint !== proposal.endpointFingerprint ||
      catalog.endpointFingerprint !== endpointFingerprint
    ) {
      return null
    }

    const matches = catalog.tools.filter((tool) => tool.name === proposal.toolName)
    const tool = matches[0]
    if (
      matches.length !== 1 ||
      !tool ||
      tool.annotations?.readOnlyHint === true ||
      !this.matchesCurrentOperation(proposal, pending.args, tool) ||
      !this.transport.validArguments(tool, pending.args)
    ) {
      return null
    }
    const expectedFingerprint = this.fingerprints.fingerprint(proposal)
    if (!expectedFingerprint || expectedFingerprint !== input.expectedFingerprint) return null
    return {
      scope,
      tool,
      endpointFingerprint,
      config: project.config,
      catalog: { tools: catalog.tools, endpointFingerprint },
      runId: pending.runId,
      toolCallId: pending.toolCallId,
      arguments: pending.args,
      approvalGrant: {
        runId: pending.runId,
        toolCallId: pending.toolCallId,
        expectedFingerprint,
        expiresAt,
      },
    }
  }

  private matchesPending(
    proposal: ToolExecutionProposalDto,
    pending: NativePendingToolCall
  ): boolean {
    return (
      pending.runId === proposal.runId &&
      pending.toolCallId === proposal.toolCallId &&
      pending.toolName === proposal.toolName &&
      this.isJsonObject(proposal.arguments) &&
      JsonHelper.canonical(pending.args) === JsonHelper.canonical(proposal.arguments)
    )
  }

  private matchesCurrentOperation(
    proposal: ToolExecutionProposalDto,
    args: McpJsonObject,
    tool: DiscoveredMcpToolDto
  ): boolean {
    return (
      tool.name === proposal.toolName &&
      this.isJsonObject(proposal.schema) &&
      JsonHelper.canonical(tool.inputSchema) === JsonHelper.canonical(proposal.schema) &&
      this.isJsonObject(proposal.arguments) &&
      JsonHelper.canonical(args) === JsonHelper.canonical(proposal.arguments)
    )
  }

  private isJsonObject(value: unknown): value is McpJsonObject {
    return (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      JsonHelper.isJsonValue(value, 64, 1024)
    )
  }
}

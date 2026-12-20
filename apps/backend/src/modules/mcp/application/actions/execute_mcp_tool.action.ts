import { inject } from '@adonisjs/core'
import { DateTime } from 'luxon'
import { GetProjectAction } from '../../../projects/api.js'
import { DiscoverProjectMcpToolsAction } from '../../../projects/api.js'
import { GetProjectDto } from '../../../projects/api.js'
import { McpToolTransportContract } from '../contracts/mcp_tool_transport.contract.js'
import type { DiscoveredMcpToolDto, McpJsonObject, McpJsonValue } from '../../../projects/api.js'
import { ToolExecutionProposalDto } from '../dtos/tool_execution_proposal.dto.js'
import { ReceiptState } from '../enums/receipt_state.enum.js'
import type { ToolExecutionOutcomeDto } from '../dtos/tool_execution_outcome.dto.js'
import { JsonHelper } from '../helpers/json.helper.js'
import { ProposalFingerprintService } from '../services/proposal_fingerprint.service.js'
import type {
  ToolDispatchAuthorization,
  ToolDispatchResult,
} from '../types/tool_dispatch_authorization.type.js'
import { ToolExecutionRepository } from '../../infrastructure/repositories/tool_execution.repository.js'

@inject()
export class ExecuteMcpToolAction {
  constructor(
    private readonly projects: GetProjectAction,
    private readonly discovery: DiscoverProjectMcpToolsAction,
    private readonly receipts: ToolExecutionRepository,
    private readonly transport: McpToolTransportContract,
    private readonly fingerprints: ProposalFingerprintService
  ) {}

  async execute(
    proposal: ToolExecutionProposalDto,
    authorization: ToolDispatchAuthorization
  ): Promise<McpJsonValue> {
    try {
      const originalTool = authorization.tool
      if (!this.validInput(proposal, originalTool)) return this.unavailable()
      const projectQuery = await GetProjectDto.from({ id: proposal.projectId })
      const project = await this.projects.execute(projectQuery)
      if (!project?.isActive || !project.mcpEndpoint) return this.unavailable()

      const currentCatalog = await this.discovery.execute(projectQuery)
      if (
        currentCatalog.status !== 'ok' ||
        currentCatalog.endpointFingerprint !== proposal.endpointFingerprint ||
        this.fingerprints.endpointFingerprint(project.mcpEndpoint) !== proposal.endpointFingerprint
      ) {
        return this.unavailable()
      }
      const currentTool = this.currentTool(currentCatalog.tools, originalTool)
      if (
        !currentTool ||
        !this.validPolicy(originalTool, currentTool, authorization, proposal) ||
        currentTool.name !== proposal.toolName ||
        JsonHelper.canonical(currentTool.inputSchema) !== JsonHelper.canonical(proposal.schema)
      ) {
        return this.unavailable()
      }
      const args = proposal.arguments
      const expiresAt = proposal.expiresAt
      if (
        !expiresAt ||
        !this.jsonObject(args) ||
        !this.transport.validArguments(currentTool, args)
      ) {
        return this.unavailable()
      }
      const expectedFingerprint =
        authorization.kind === 'confirmed'
          ? authorization.grant.expectedFingerprint
          : this.fingerprints.fingerprint(proposal)
      const receiptFingerprint = this.fingerprints.fingerprint(proposal)
      if (!receiptFingerprint || receiptFingerprint !== expectedFingerprint) {
        return this.unavailable()
      }

      const receipt = await this.receipts.register(proposal, expectedFingerprint)
      if (!receipt) return this.unavailable()
      let outcome
      try {
        outcome = await this.transport.dispatch({
          endpoint: project.mcpEndpoint,
          tool: currentTool,
          args,
          expiresAtMs: expiresAt.toMillis(),
        })
      } catch {
        return this.uncertain()
      }
      if (outcome.status === 'UNCERTAIN') return this.uncertain()

      const receiptOutcome: ToolExecutionOutcomeDto =
        outcome.status === 'SUCCEEDED'
          ? { outcome: ReceiptState.SUCCEEDED, receipt: receipt.id }
          : { outcome: ReceiptState.FAILED, receipt: receipt.id }
      try {
        const reconciled = await this.receipts.reconcile(
          proposal.projectId,
          proposal.conversationId,
          receipt.id,
          receiptOutcome
        )
        if (!reconciled || reconciled.state !== receiptOutcome.outcome) {
          return this.uncertain()
        }
      } catch {
        return this.uncertain()
      }
      return outcome.status === 'SUCCEEDED' ? outcome.result : this.unavailable()
    } catch {
      return this.unavailable()
    }
  }

  private validInput(
    proposal: ToolExecutionProposalDto,
    originalTool: DiscoveredMcpToolDto
  ): boolean {
    return (
      this.identifier(proposal.projectId) &&
      this.identifier(proposal.actorId) &&
      this.identifier(proposal.conversationId) &&
      this.identifier(proposal.runId) &&
      this.identifier(proposal.toolCallId) &&
      this.identifier(proposal.toolName) &&
      proposal.toolName === originalTool.name &&
      /^[0-9a-f]{64}$/u.test(proposal.endpointFingerprint) &&
      this.jsonObject(proposal.arguments) &&
      this.jsonObject(proposal.schema) &&
      JsonHelper.canonical(proposal.schema) === JsonHelper.canonical(originalTool.inputSchema) &&
      Boolean(proposal.expiresAt?.isValid && proposal.expiresAt > DateTime.utc())
    )
  }

  private currentTool(
    tools: readonly DiscoveredMcpToolDto[],
    original: DiscoveredMcpToolDto
  ): DiscoveredMcpToolDto | null {
    const matches = tools.filter(({ name }) => name === original.name)
    const current = matches[0]
    if (
      matches.length !== 1 ||
      !current ||
      JsonHelper.canonical(current.inputSchema) !== JsonHelper.canonical(original.inputSchema) ||
      JsonHelper.canonical(current.annotations ?? {}) !==
        JsonHelper.canonical(original.annotations ?? {})
    ) {
      return null
    }
    return current
  }

  private validPolicy(
    original: DiscoveredMcpToolDto,
    current: DiscoveredMcpToolDto,
    authorization: ToolDispatchAuthorization,
    proposal: ToolExecutionProposalDto
  ): boolean {
    if (original.annotations?.readOnlyHint !== current.annotations?.readOnlyHint) return false
    if (authorization.kind === 'direct_read') {
      return current.annotations?.readOnlyHint === true
    }
    const grant = authorization.grant
    return (
      current.annotations?.readOnlyHint !== true &&
      grant.runId === proposal.runId &&
      grant.toolCallId === proposal.toolCallId &&
      grant.expiresAt.toMillis() === proposal.expiresAt?.toMillis() &&
      grant.expiresAt.isValid &&
      grant.expiresAt > DateTime.utc()
    )
  }

  private identifier(value: string): boolean {
    return value.trim().length > 0
  }

  private jsonObject(value: McpJsonValue): value is McpJsonObject {
    return (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      JsonHelper.isJsonValue(value, 64, 1024)
    )
  }

  private unavailable(): ToolDispatchResult {
    return { status: 'unavailable' }
  }

  private uncertain(): ToolDispatchResult {
    return { status: 'uncertain' }
  }
}

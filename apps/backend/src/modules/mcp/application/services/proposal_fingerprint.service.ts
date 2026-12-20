import { createHash } from 'node:crypto'
import { DateTime } from 'luxon'
import type { ToolExecutionProposalDto } from '../dtos/tool_execution_proposal.dto.js'
import { JsonHelper } from '../helpers/json.helper.js'
import type { McpJsonObject } from '../../../projects/api.js'

const maxProposalBytes = 64 * 1024
const maxDepth = 64
const maxKeyLength = 1024

export class ProposalFingerprintService {
  fingerprint(proposal: ToolExecutionProposalDto): string | null {
    const exact = this.serializeProposal(proposal)
    return exact ? createHash('sha256').update(exact).digest('hex') : null
  }

  operationFingerprint(proposal: ToolExecutionProposalDto): string | null {
    const operation = this.serializeOperation(proposal)
    return operation ? createHash('sha256').update(operation).digest('hex') : null
  }

  endpointFingerprint(endpoint: string | null): string | null {
    return endpoint === null ? null : createHash('sha256').update(endpoint).digest('hex')
  }

  private serializeProposal(proposal: ToolExecutionProposalDto): string | null {
    if (
      !this.isValidOperation(proposal) ||
      !proposal.expiresAt ||
      !DateTime.isDateTime(proposal.expiresAt) ||
      !proposal.expiresAt.isValid
    ) {
      return null
    }
    const serialized = JsonHelper.canonical({
      ...this.operationFields(proposal),
      expiresAt: proposal.expiresAt.toUTC().toISO(),
    })
    return Buffer.byteLength(serialized, 'utf8') <= maxProposalBytes ? serialized : null
  }

  private serializeOperation(proposal: ToolExecutionProposalDto): string | null {
    if (!this.isValidOperation(proposal)) return null
    const serialized = JsonHelper.canonical(this.operationFields(proposal))
    return Buffer.byteLength(serialized, 'utf8') <= maxProposalBytes ? serialized : null
  }

  private isValidOperation(proposal: ToolExecutionProposalDto): boolean {
    if (
      !this.isBoundedJson(proposal.arguments) ||
      !this.isBoundedJson(proposal.schema) ||
      !/^[0-9a-f]{64}$/u.test(proposal.endpointFingerprint)
    ) {
      return false
    }
    return (
      Buffer.byteLength(JsonHelper.canonical(this.operationFields(proposal)), 'utf8') <=
      maxProposalBytes
    )
  }

  private operationFields(proposal: ToolExecutionProposalDto): McpJsonObject {
    return {
      projectId: proposal.projectId,
      conversationId: proposal.conversationId,
      actorId: proposal.actorId,
      runId: proposal.runId,
      toolCallId: proposal.toolCallId,
      toolName: proposal.toolName,
      arguments: proposal.arguments,
      schema: proposal.schema,
      endpointFingerprint: proposal.endpointFingerprint,
    }
  }

  private isBoundedJson(value: unknown): boolean {
    return JsonHelper.isJsonValue(value, maxDepth, maxKeyLength)
  }
}

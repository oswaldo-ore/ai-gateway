import { createHash } from 'node:crypto'
import { DateTime } from 'luxon'
import type { ToolExecutionProposalDto } from '../dtos/tool_execution_proposal.dto.js'
import { JsonHelper } from '../helpers/json.helper.js'

const maxProposalBytes = 64 * 1024
const maxDepth = 64
const maxKeyLength = 1024

export class ProposalFingerprintService {
  fingerprint(proposal: ToolExecutionProposalDto): string | null {
    const exact = this.serializeProposal(proposal)
    return exact ? createHash('sha256').update(exact).digest('hex') : null
  }

  endpointFingerprint(endpoint: string | null): string | null {
    return endpoint === null ? null : createHash('sha256').update(endpoint).digest('hex')
  }

  private serializeProposal(proposal: ToolExecutionProposalDto): string | null {
    if (
      !this.isBoundedJson(proposal.arguments) ||
      !this.isBoundedJson(proposal.schema) ||
      !proposal.expiresAt ||
      !DateTime.isDateTime(proposal.expiresAt) ||
      !proposal.expiresAt.isValid ||
      !/^[0-9a-f]{64}$/u.test(proposal.endpointFingerprint)
    ) {
      return null
    }
    const serialized = JsonHelper.canonical({
      projectId: proposal.projectId,
      conversationId: proposal.conversationId,
      actorId: proposal.actorId,
      runId: proposal.runId,
      toolCallId: proposal.toolCallId,
      toolName: proposal.toolName,
      arguments: proposal.arguments,
      schema: proposal.schema,
      endpointFingerprint: proposal.endpointFingerprint,
      expiresAt: proposal.expiresAt.toUTC().toISO(),
    })
    return Buffer.byteLength(serialized, 'utf8') <= maxProposalBytes ? serialized : null
  }

  private isBoundedJson(value: unknown): boolean {
    return JsonHelper.isJsonValue(value, maxDepth, maxKeyLength)
  }
}

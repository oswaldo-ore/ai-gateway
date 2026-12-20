import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import type { ToolExecutionOutcomeDto } from '../../application/dtos/tool_execution_outcome.dto.js'
import type { ToolExecutionProposalDto } from '../../application/dtos/tool_execution_proposal.dto.js'
import type { ToolExecutionReceiptDto } from '../../application/dtos/tool_execution_receipt.dto.js'
import { ReceiptState } from '../../application/enums/receipt_state.enum.js'
import { ProposalFingerprintService } from '../../application/services/proposal_fingerprint.service.js'
import ToolExecution from '../models/tool_execution.model.js'

export class ToolExecutionRepository {
  private readonly fingerprints = new ProposalFingerprintService()

  private toReceipt(row: ToolExecution): ToolExecutionReceiptDto {
    const result = row.result
    return {
      id: row.id,
      projectId: row.projectId,
      conversationId: row.conversationId,
      runId: row.runId,
      toolCallId: row.toolCallId,
      proposalFingerprint: row.proposalFingerprint,
      expiresAt: row.expiresAt,
      state: row.state,
      result,
    }
  }

  private isValidOutcome(outcome: ToolExecutionOutcomeDto): boolean {
    // Keep the reference within the matching PostgreSQL result constraint.
    return /^[A-Za-z0-9._:-]{1,128}$/u.test(outcome.receipt)
  }

  private async currentBinding(
    trx: TransactionClientContract,
    proposal: ToolExecutionProposalDto
  ): Promise<boolean> {
    const current = await trx
      .from('projects as p')
      .join('conversations as c', function () {
        this.on('c.project_id', '=', 'p.id').andOnVal('c.id', '=', proposal.conversationId)
      })
      .join('channel_identities as ci', function () {
        this.on('ci.project_id', '=', 'c.project_id').andOn('ci.id', '=', 'c.identity_id')
      })
      .where('p.id', proposal.projectId)
      .select(
        'p.mcp_endpoint',
        'p.is_active',
        'c.id as conversation_id',
        'c.status as conversation_status',
        'ci.id as actor_id'
      )
      .forShare()
      .first()
    return Boolean(
      current &&
      current.is_active &&
      current.conversation_status === 'OPEN' &&
      current.conversation_id === proposal.conversationId &&
      current.actor_id === proposal.actorId &&
      this.fingerprints.endpointFingerprint(current.mcp_endpoint) === proposal.endpointFingerprint
    )
  }

  async register(
    proposal: ToolExecutionProposalDto,
    expectedFingerprint: string
  ): Promise<ToolExecutionReceiptDto | null> {
    const proposalFingerprint = this.fingerprints.fingerprint(proposal)
    if (!proposalFingerprint || proposalFingerprint !== expectedFingerprint) return null
    return db.transaction(async (trx) => {
      if (!(await this.currentBinding(trx, proposal))) return null

      const expiresAt = proposal.expiresAt
      if (!expiresAt || expiresAt <= DateTime.utc()) return null
      const inserted = await trx
        .table('tool_executions')
        .insert({
          project_id: proposal.projectId,
          conversation_id: proposal.conversationId,
          run_id: proposal.runId,
          tool_call_id: proposal.toolCallId,
          proposal_fingerprint: proposalFingerprint,
          expires_at: expiresAt.toSQL(),
          state: ReceiptState.UNCERTAIN,
          result: null,
        })
        .onConflict(['project_id', 'conversation_id', 'run_id', 'tool_call_id'])
        .ignore()
        .returning('id')
      const id = inserted[0]?.id
      if (typeof id !== 'string') return null
      const row = await ToolExecution.query({ client: trx }).where('id', id).first()
      return row ? this.toReceipt(row) : null
    })
  }

  async reconcile(
    projectId: string,
    conversationId: string,
    receiptId: string,
    outcome: ToolExecutionOutcomeDto
  ): Promise<ToolExecutionReceiptDto | null> {
    if (!this.isValidOutcome(outcome)) return null
    return db.transaction(async (trx) => {
      const updated = await trx
        .from('tool_executions')
        .where('project_id', projectId)
        .where('conversation_id', conversationId)
        .where('id', receiptId)
        .where('state', ReceiptState.UNCERTAIN)
        .update({
          state: outcome.outcome,
          result: outcome,
          updated_at: DateTime.utc().toSQL(),
        })
        .returning('id')
      const id = updated[0]?.id
      if (typeof id !== 'string') return null
      const row = await ToolExecution.query({ client: trx }).where('id', id).first()
      return row ? this.toReceipt(row) : null
    })
  }

  async find(
    projectId: string,
    conversationId: string,
    runId: string,
    toolCallId: string
  ): Promise<ToolExecutionReceiptDto | null> {
    const row = await ToolExecution.query()
      .where('project_id', projectId)
      .where('conversation_id', conversationId)
      .where('run_id', runId)
      .where('tool_call_id', toolCallId)
      .first()
    return row ? this.toReceipt(row) : null
  }
}

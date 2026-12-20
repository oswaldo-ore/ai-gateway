import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { createHash } from 'node:crypto'
import { DateTime } from 'luxon'
import ToolExecution from '../models/tool_execution.model.js'

type JsonValue =
  null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue }
type ReceiptState = 'UNCERTAIN' | 'SUCCEEDED' | 'FAILED'
export type ToolExecutionReceipt = Readonly<{
  id: string
  projectId: string
  conversationId: string
  runId: string
  toolCallId: string
  proposalFingerprint: string
  expiresAt: DateTime
  state: ReceiptState
  result: Readonly<{ outcome: 'SUCCEEDED' | 'FAILED'; receipt: string }> | null
}>
export type ToolExecutionProposal = Readonly<{
  projectId: string
  conversationId: string
  actorId: string
  runId: string
  toolCallId: string
  toolName: string
  arguments: JsonValue
  schema: JsonValue
  endpointFingerprint: string
  expiresAt: DateTime
}>

const maxProposalBytes = 64 * 1024

function validJson(value: JsonValue, depth = 0, ancestors = new WeakSet<object>()): boolean {
  if (depth > 64) return false
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true
  if (typeof value === 'number') return Number.isFinite(value)
  if (typeof value !== 'object' || ancestors.has(value)) return false
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype) return false
  ancestors.add(value)
  const valid = Array.isArray(value)
    ? Array.from(value, (entry) => validJson(entry, depth + 1, ancestors)).every(Boolean)
    : Object.entries(value).every(
        ([key, entry]) => key.length <= 1024 && validJson(entry, depth + 1, ancestors)
      )
  ancestors.delete(value)
  return valid
}

function compareCodePoints(left: string, right: string): number {
  const leftPoints = Array.from(left, (character) => character.codePointAt(0) ?? 0)
  const rightPoints = Array.from(right, (character) => character.codePointAt(0) ?? 0)
  const sharedLength = Math.min(leftPoints.length, rightPoints.length)
  for (let index = 0; index < sharedLength; index += 1) {
    const difference = leftPoints[index]! - rightPoints[index]!
    if (difference !== 0) return difference
  }
  return leftPoints.length - rightPoints.length
}

function canonical(value: JsonValue): string {
  if (Array.isArray(value)) return `[${value.map((entry) => canonical(entry)).join(',')}]`
  if (value !== null && typeof value === 'object') {
    return `{${Object.entries(value)
      .sort(([left], [right]) => compareCodePoints(left, right))
      .map(([key, entry]) => `${JSON.stringify(key)}:${canonical(entry)}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

function serializeProposal(proposal: ToolExecutionProposal): string | null {
  if (
    !validJson(proposal.arguments) ||
    !validJson(proposal.schema) ||
    !proposal.expiresAt.isValid ||
    !/^[0-9a-f]{64}$/u.test(proposal.endpointFingerprint)
  )
    return null
  const serialized = canonical({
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

export function fingerprint(proposal: ToolExecutionProposal): string | null {
  const exact = serializeProposal(proposal)
  return exact ? createHash('sha256').update(exact).digest('hex') : null
}

function endpointFingerprint(endpoint: string | null): string | null {
  return endpoint === null ? null : createHash('sha256').update(endpoint).digest('hex')
}

function toReceipt(row: ToolExecution): ToolExecutionReceipt {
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

export class ToolExecutionRepository {
  private async currentBinding(
    trx: TransactionClientContract,
    proposal: ToolExecutionProposal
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
      endpointFingerprint(current.mcp_endpoint) === proposal.endpointFingerprint
    )
  }

  async register(
    proposal: ToolExecutionProposal,
    expectedFingerprint: string
  ): Promise<ToolExecutionReceipt | null> {
    const proposalFingerprint = fingerprint(proposal)
    if (!proposalFingerprint || proposalFingerprint !== expectedFingerprint) return null
    return db.transaction(async (trx) => {
      if (!(await this.currentBinding(trx, proposal))) return null

      if (proposal.expiresAt <= DateTime.utc()) return null
      const inserted = await trx
        .table('tool_executions')
        .insert({
          project_id: proposal.projectId,
          conversation_id: proposal.conversationId,
          run_id: proposal.runId,
          tool_call_id: proposal.toolCallId,
          proposal_fingerprint: proposalFingerprint,
          expires_at: proposal.expiresAt.toSQL(),
          state: 'UNCERTAIN',
          result: null,
        })
        .onConflict(['project_id', 'conversation_id', 'run_id', 'tool_call_id'])
        .ignore()
        .returning('id')
      const id = inserted[0]?.id
      if (typeof id !== 'string') return null
      const row = await ToolExecution.query({ client: trx }).where('id', id).first()
      return row ? toReceipt(row) : null
    })
  }

  async reconcile(
    projectId: string,
    conversationId: string,
    receiptId: string,
    outcome: Readonly<{ outcome: 'SUCCEEDED' | 'FAILED'; receipt: string }>
  ): Promise<ToolExecutionReceipt | null> {
    if (!/^[A-Za-z0-9._:-]{1,128}$/u.test(outcome.receipt)) return null
    return db.transaction(async (trx) => {
      const updated = await trx
        .from('tool_executions')
        .where('project_id', projectId)
        .where('conversation_id', conversationId)
        .where('id', receiptId)
        .where('state', 'UNCERTAIN')
        .update({
          state: outcome.outcome,
          result: outcome,
          updated_at: DateTime.utc().toSQL(),
        })
        .returning('id')
      const id = updated[0]?.id
      if (typeof id !== 'string') return null
      const row = await ToolExecution.query({ client: trx }).where('id', id).first()
      return row ? toReceipt(row) : null
    })
  }

  async find(
    projectId: string,
    conversationId: string,
    runId: string,
    toolCallId: string
  ): Promise<ToolExecutionReceipt | null> {
    const row = await ToolExecution.query()
      .where('project_id', projectId)
      .where('conversation_id', conversationId)
      .where('run_id', runId)
      .where('tool_call_id', toolCallId)
      .first()
    return row ? toReceipt(row) : null
  }
}

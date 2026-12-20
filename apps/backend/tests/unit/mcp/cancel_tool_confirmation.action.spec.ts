import { test } from '@japa/runner'
import { AgentProposalContract } from '../../../src/modules/ai/application/contracts/agent_proposal.contract.js'
import type { AgentConversationScopeDto } from '../../../src/modules/ai/application/dtos/agent_conversation_scope.dto.js'
import type { NativePendingToolCall } from '../../../src/modules/ai/application/types/native_pending_tool_call.type.js'
import { CancelToolConfirmationAction } from '../../../src/modules/mcp/application/actions/cancel_tool_confirmation.action.js'
import { CancelToolConfirmationDto } from '../../../src/modules/mcp/application/dtos/cancel_tool_confirmation.dto.js'
import type { ToolExecutionReceiptDto } from '../../../src/modules/mcp/application/dtos/tool_execution_receipt.dto.js'
import { ReceiptState } from '../../../src/modules/mcp/application/enums/receipt_state.enum.js'
import { ToolExecutionRepository } from '../../../src/modules/mcp/infrastructure/repositories/tool_execution.repository.js'
import { DateTime } from 'luxon'

const scope: AgentConversationScopeDto = {
  projectId: '11111111-1111-4111-8111-111111111111',
  channelIdentityId: '22222222-2222-4222-8222-222222222222',
  conversationId: '33333333-3333-4333-8333-333333333333',
  threadKey: '44444444-4444-4444-8444-444444444444',
}
const call: NativePendingToolCall = {
  runId: 'native-run',
  toolCallId: 'native-call',
  toolName: 'fixture_tool',
  args: { value: 'synthetic' },
}
const input = { ...scope, runId: call.runId, toolCallId: call.toolCallId }

class FakeAgentProposal extends AgentProposalContract {
  pendingCall: NativePendingToolCall | null = call
  declineResult = true
  declineCalls: Readonly<{ scope: AgentConversationScopeDto; call: NativePendingToolCall }>[] = []

  async pending(): Promise<NativePendingToolCall | null> {
    return this.pendingCall
  }

  async decline(
    currentScope: AgentConversationScopeDto,
    currentCall: NativePendingToolCall
  ): Promise<boolean> {
    this.declineCalls.push({ scope: currentScope, call: currentCall })
    return this.declineResult
  }
}

class FakeToolExecutionRepository extends ToolExecutionRepository {
  receipt: ToolExecutionReceiptDto | null = null
  findCalls: string[][] = []

  override async find(
    projectId: string,
    conversationId: string,
    runId: string,
    toolCallId: string
  ): Promise<ToolExecutionReceiptDto | null> {
    this.findCalls.push([projectId, conversationId, runId, toolCallId])
    return this.receipt
  }
}

test('declines the exact scoped native proposal when no dispatch receipt exists', async ({
  assert,
}) => {
  const agent = new FakeAgentProposal()
  const receipts = new FakeToolExecutionRepository()
  const action = new CancelToolConfirmationAction(agent, receipts)
  const dto = await CancelToolConfirmationDto.from(input)

  assert.isTrue(await action.execute(dto))
  assert.deepEqual(agent.declineCalls, [{ scope, call }])
  assert.deepEqual(receipts.findCalls, [
    [scope.projectId, scope.conversationId, call.runId, call.toolCallId],
  ])
})

test('does not decline a stale or out-of-scope reference', async ({ assert }) => {
  const staleAgent = new FakeAgentProposal()
  const staleReceipts = new FakeToolExecutionRepository()
  const staleAction = new CancelToolConfirmationAction(staleAgent, staleReceipts)
  const staleDto = await CancelToolConfirmationDto.from({ ...input, toolCallId: 'replacement' })
  assert.isFalse(await staleAction.execute(staleDto))
  assert.isEmpty(staleAgent.declineCalls)
  assert.isEmpty(staleReceipts.findCalls)

  const outOfScopeAgent = new FakeAgentProposal()
  outOfScopeAgent.pendingCall = null
  const outOfScopeReceipts = new FakeToolExecutionRepository()
  const outOfScopeAction = new CancelToolConfirmationAction(outOfScopeAgent, outOfScopeReceipts)
  assert.isFalse(await outOfScopeAction.execute(await CancelToolConfirmationDto.from(input)))
  assert.isEmpty(outOfScopeAgent.declineCalls)
  assert.isEmpty(outOfScopeReceipts.findCalls)
})

test('does not decline after a dispatch receipt has been reserved', async ({ assert }) => {
  const agent = new FakeAgentProposal()
  const receipts = new FakeToolExecutionRepository()
  receipts.receipt = {
    id: 'receipt',
    projectId: scope.projectId,
    conversationId: scope.conversationId,
    runId: call.runId,
    toolCallId: call.toolCallId,
    proposalFingerprint: 'a'.repeat(64),
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
    state: ReceiptState.UNCERTAIN,
    result: null,
  }
  const action = new CancelToolConfirmationAction(agent, receipts)

  assert.isFalse(await action.execute(await CancelToolConfirmationDto.from(input)))
  assert.isEmpty(agent.declineCalls)
})

test('validates confirmation scope and native identifiers at DTO ingress', async ({ assert }) => {
  await assert.rejects(() => CancelToolConfirmationDto.from({ ...input, projectId: 'invalid' }))
  await assert.rejects(() => CancelToolConfirmationDto.from({ ...input, runId: ' ' }))
})

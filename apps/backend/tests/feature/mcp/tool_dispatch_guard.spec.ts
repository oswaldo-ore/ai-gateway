import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import env from '#start/env'
import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import {
  AgentToolDispatchContract,
  type AgentToolDispatchInput,
} from '../../../src/modules/ai/api.js'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import type { DiscoveredMcpToolDto } from '../../../src/modules/projects/application/dtos/discovered_mcp_tool.dto.js'
import type { McpTransportDiscoveryResult } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import type { McpJsonObject } from '../../../src/modules/projects/api.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { McpToolTransportContract } from '../../../src/modules/mcp/application/contracts/mcp_tool_transport.contract.js'
import type { McpToolTransportInput } from '../../../src/modules/mcp/application/types/mcp_tool_transport_input.type.js'
import type { McpToolTransportOutcome } from '../../../src/modules/mcp/application/types/mcp_tool_transport_outcome.type.js'
import { McpToolTransportStatus } from '../../../src/modules/mcp/application/enums/mcp_tool_transport_status.enum.js'
import { ReceiptState } from '../../../src/modules/mcp/application/enums/receipt_state.enum.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import { ToolExecutionRepository } from '../../../src/modules/mcp/infrastructure/repositories/tool_execution.repository.js'

const endpoint = 'https://mcp.example.test/fixture'
const tool: DiscoveredMcpToolDto = {
  name: 'fixture_read',
  inputSchema: {
    type: 'object',
    properties: { value: { type: 'string', minLength: 1 } },
    required: ['value'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true },
}

class FixtureDiscovery extends McpDiscoveryContract {
  readonly endpoints: string[] = []

  async discover(currentEndpoint: string): Promise<McpTransportDiscoveryResult> {
    this.endpoints.push(currentEndpoint)
    return { status: 'ok', tools: [tool] }
  }
}

class FixtureTransport extends McpToolTransportContract {
  calls: McpToolTransportInput[] = []
  uncertain = false

  validArguments(_tool: DiscoveredMcpToolDto, args: McpJsonObject): boolean {
    return typeof args.value === 'string' && args.value.length > 0
  }

  async dispatch(input: McpToolTransportInput): Promise<McpToolTransportOutcome> {
    this.calls.push(input)
    return this.uncertain
      ? { status: McpToolTransportStatus.UNCERTAIN }
      : { status: McpToolTransportStatus.SUCCEEDED, result: { fixture: 'sanitized' } }
  }
}

test.group('Gateway MCP tool dispatch guard', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('uses the bound dispatch port and real receipt repository to fence concurrent and uncertain calls', async ({
    assert,
  }) => {
    const configuredToolLimit = env.get('F05_MAX_TOOL_CALLS')
    const processToolLimit = process.env.F05_MAX_TOOL_CALLS
    env.set('F05_MAX_TOOL_CALLS', 10)
    const discovery = new FixtureDiscovery()
    const transport = new FixtureTransport()
    app.container.swap(McpDiscoveryContract, () => discovery)
    app.container.swap(McpToolTransportContract, () => transport)
    try {
      const suffix = randomUUID()
      const project = await new CreateProjectAction(new ProjectRepository()).execute(
        await CreateProjectDto.from({
          name: `Dispatch guard ${suffix}`,
          agentName: 'Synthetic dispatch agent',
          systemPrompt: 'Synthetic fixture only',
          mcpEndpoint: endpoint,
        })
      )
      const accountId = randomUUID()
      const identityId = randomUUID()
      const conversationId = randomUUID()
      await db.transaction(async (trx) => {
        await trx.table('whatsapp_accounts').insert({
          id: accountId,
          project_id: project.id,
          instance_name: `dispatch-${suffix}`,
          status: 'DISCONNECTED',
        })
        await trx.table('channel_identities').insert({
          id: identityId,
          project_id: project.id,
          account_id: accountId,
          external_sender_id: `dispatch-actor-${suffix}`,
        })
        await trx.table('conversations').insert({
          id: conversationId,
          project_id: project.id,
          identity_id: identityId,
          thread_key: `dispatch-${suffix}`,
          status: 'OPEN',
        })
      })
      const endpointFingerprint = new ProposalFingerprintService().endpointFingerprint(endpoint)
      if (!endpointFingerprint) throw new Error('Synthetic endpoint fingerprint was not created')
      const input: AgentToolDispatchInput = {
        scope: {
          projectId: project.id,
          channelIdentityId: identityId,
          conversationId,
          threadKey: `dispatch-${suffix}`,
        },
        tool,
        endpointFingerprint,
        runId: `run-${suffix}`,
        toolCallId: `call-${suffix}`,
        arguments: { value: 'concurrent read' },
      }
      const dispatch = await app.container.make(AgentToolDispatchContract)
      const [first, duplicate] = await Promise.all([
        dispatch.dispatch(input),
        dispatch.dispatch(input),
      ])
      assert.equal(transport.calls.length, 1)
      assert.deepEqual(
        [first, duplicate].sort((left, right) =>
          JSON.stringify(left).localeCompare(JSON.stringify(right))
        ),
        [{ fixture: 'sanitized' }, { status: 'unavailable' }]
      )
      assert.deepEqual(discovery.endpoints, [endpoint, endpoint])

      const receipts = new ToolExecutionRepository()
      const completed = await receipts.find(
        project.id,
        conversationId,
        input.runId,
        input.toolCallId
      )
      assert.equal(completed?.state, ReceiptState.SUCCEEDED)
      assert.deepEqual(completed?.result, {
        outcome: ReceiptState.SUCCEEDED,
        receipt: completed?.id,
      })

      const uncertainInput: AgentToolDispatchInput = {
        ...input,
        runId: `uncertain-run-${suffix}`,
        toolCallId: `uncertain-call-${suffix}`,
        arguments: { value: 'uncertain read' },
      }
      transport.uncertain = true
      assert.deepEqual(await dispatch.dispatch(uncertainInput), { status: 'uncertain' })
      assert.deepEqual(await dispatch.dispatch(uncertainInput), { status: 'unavailable' })
      assert.equal(transport.calls.length, 2)
      const uncertain = await receipts.find(
        project.id,
        conversationId,
        uncertainInput.runId,
        uncertainInput.toolCallId
      )
      assert.equal(uncertain?.state, ReceiptState.UNCERTAIN)
      assert.isNull(uncertain?.result)
      const uncertainRetryInput = {
        ...uncertainInput,
        toolCallId: `uncertain-retry-${suffix}`,
      }
      assert.deepEqual(await dispatch.dispatch(uncertainRetryInput), { status: 'unavailable' })
      assert.equal(transport.calls.length, 2)
      assert.isTrue(
        await receipts.hasUncertainDispatch(project.id, conversationId, uncertainInput.runId)
      )
      assert.isFalse(
        await receipts.hasReachedLimit(project.id, conversationId, uncertainInput.runId)
      )

      transport.uncertain = false
      const independentRunInput = {
        ...input,
        runId: `independent-run-${suffix}`,
        toolCallId: `independent-call-${suffix}`,
      }
      assert.deepEqual(await dispatch.dispatch(independentRunInput), { fixture: 'sanitized' })

      const cappedRunId = `capped-run-${suffix}`
      for (let index = 0; index < 9; index += 1) {
        assert.deepEqual(
          await dispatch.dispatch({
            ...input,
            runId: cappedRunId,
            toolCallId: `capped-known-${index}-${suffix}`,
            arguments: { value: `known-${index}` },
          }),
          { fixture: 'sanitized' }
        )
      }
      const finalSlotCalls = await Promise.all(
        [0, 1].map((index) =>
          dispatch.dispatch({
            ...input,
            runId: cappedRunId,
            toolCallId: `capped-final-${index}-${suffix}`,
            arguments: { value: `final-${index}` },
          })
        )
      )
      assert.equal(
        finalSlotCalls.filter(
          (result) => typeof result === 'object' && result !== null && 'fixture' in result
        ).length,
        1
      )
      assert.equal(transport.calls.length, 13)
      assert.isTrue(await receipts.hasReachedLimit(project.id, conversationId, cappedRunId))
      assert.isFalse(await receipts.hasUncertainDispatch(project.id, conversationId, cappedRunId))
      assert.deepEqual(
        await dispatch.dispatch({
          ...input,
          runId: cappedRunId,
          toolCallId: `capped-sequential-${suffix}`,
          arguments: { value: 'after concurrent cap' },
        }),
        { status: 'unavailable' }
      )
      assert.equal(transport.calls.length, 13)

      const scopedConversationId = randomUUID()
      const scopedIdentityId = randomUUID()
      await db.transaction(async (trx) => {
        await trx.table('channel_identities').insert({
          id: scopedIdentityId,
          project_id: project.id,
          account_id: accountId,
          external_sender_id: `dispatch-independent-actor-${suffix}`,
        })
        await trx.table('conversations').insert({
          id: scopedConversationId,
          project_id: project.id,
          identity_id: scopedIdentityId,
          thread_key: `dispatch-independent-${suffix}`,
          status: 'OPEN',
        })
      })
      assert.deepEqual(
        await dispatch.dispatch({
          ...input,
          scope: {
            ...input.scope,
            channelIdentityId: scopedIdentityId,
            conversationId: scopedConversationId,
            threadKey: `dispatch-independent-${suffix}`,
          },
          runId: cappedRunId,
          toolCallId: `independent-scope-${suffix}`,
        }),
        { fixture: 'sanitized' }
      )

      env.set('F05_MAX_TOOL_CALLS', 2)
      const loweredRunId = `lowered-run-${suffix}`
      assert.deepEqual(
        await dispatch.dispatch({
          ...input,
          runId: loweredRunId,
          toolCallId: `lowered-known-${suffix}`,
          arguments: { value: 'lowered-known' },
        }),
        { fixture: 'sanitized' }
      )
      const loweredFinalSlotCalls = await Promise.all(
        [0, 1].map((index) =>
          dispatch.dispatch({
            ...input,
            runId: loweredRunId,
            toolCallId: `lowered-final-${index}-${suffix}`,
            arguments: { value: `lowered-final-${index}` },
          })
        )
      )
      assert.equal(
        loweredFinalSlotCalls.filter(
          (result) => typeof result === 'object' && result !== null && 'fixture' in result
        ).length,
        1
      )
      assert.deepEqual(
        await dispatch.dispatch({
          ...input,
          runId: loweredRunId,
          toolCallId: `lowered-sequential-${suffix}`,
          arguments: { value: 'after lowered cap' },
        }),
        { status: 'unavailable' }
      )
      assert.equal(transport.calls.length, 16)
      assert.isTrue(await receipts.hasReachedLimit(project.id, conversationId, loweredRunId))
      assert.isFalse(await receipts.hasUncertainDispatch(project.id, conversationId, loweredRunId))
    } finally {
      env.set('F05_MAX_TOOL_CALLS', configuredToolLimit)
      if (processToolLimit === undefined) delete process.env.F05_MAX_TOOL_CALLS
      else process.env.F05_MAX_TOOL_CALLS = processToolLimit
      app.container.restore(McpDiscoveryContract)
      app.container.restore(McpToolTransportContract)
    }
  })
})

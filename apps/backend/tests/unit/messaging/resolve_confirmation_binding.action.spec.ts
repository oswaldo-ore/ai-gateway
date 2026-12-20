import { randomUUID } from 'node:crypto'
import { DateTime } from 'luxon'
import { test } from '@japa/runner'
import { ProcessMessageDto } from '../../../src/modules/messaging/application/dtos/process_message.dto.js'
import { ResolveConfirmationBindingAction } from '../../../src/modules/messaging/application/actions/resolve_confirmation_binding.action.js'
import { MessageConfirmationStatus } from '../../../src/modules/messaging/application/enums/message_confirmation_status.enum.js'
import type { NativePendingToolCall } from '../../../src/modules/ai/application/types/native_pending_tool_call.type.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import type { ProjectMcpDiscoveryDto } from '../../../src/modules/projects/application/dtos/project_mcp_discovery.dto.js'
import type { DiscoveredMcpToolDto } from '../../../src/modules/projects/application/dtos/discovered_mcp_tool.dto.js'
import { GetProjectAction } from '../../../src/modules/projects/application/actions/get_project.action.js'
import { DiscoverProjectMcpToolsAction } from '../../../src/modules/projects/application/actions/discover_project_mcp_tools.action.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'
import type { PresentedToolConfirmation } from '../../../src/modules/messaging/application/types/presented_tool_confirmation.type.js'

const endpoint = 'https://mcp.example.test/public'
const tool: DiscoveredMcpToolDto = {
  name: 'fixture_tool',
  description: 'Synthetic tool.',
  inputSchema: {
    type: 'object',
    properties: { value: { type: 'string' } },
    required: ['value'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: false },
}
const pending: NativePendingToolCall = {
  runId: 'native-run',
  toolCallId: 'native-call',
  toolName: tool.name,
  args: { value: 'exact' },
}

async function createFixture(quoted = true) {
  const input = await ProcessMessageDto.from({
    projectId: randomUUID(),
    accountId: randomUUID(),
    identityId: randomUUID(),
    conversationId: randomUUID(),
    messageId: randomUUID(),
    ...(quoted ? { replyToProviderMessageId: 'provider-confirmation' } : {}),
  })
  const fingerprints = new ProposalFingerprintService()
  const endpointFingerprint = fingerprints.endpointFingerprint(endpoint) ?? ''
  const proposal = await ToolExecutionProposalDto.from({
    projectId: input.projectId,
    conversationId: input.conversationId,
    actorId: input.identityId,
    runId: pending.runId,
    toolCallId: pending.toolCallId,
    toolName: pending.toolName,
    arguments: pending.args,
    schema: tool.inputSchema,
    endpointFingerprint,
    expiresAt: null,
  })
  const project: ProjectDto = {
    id: input.projectId,
    name: 'Synthetic project',
    isActive: true,
    mcpEndpoint: endpoint,
    config: { agentName: 'Synthetic', systemPrompt: 'Synthetic', revision: 1 },
  }
  const state: {
    project: ProjectDto | null
    discovery: ProjectMcpDiscoveryDto
    presented: PresentedToolConfirmation | null
    repositoryError: Error | null
    lookupFailure: Readonly<{ source: 'project' | 'discovery'; error: Error }> | null
    lookups: string[]
  } = {
    project,
    discovery: { status: 'ok', tools: [tool], endpointFingerprint },
    presented: {
      operationFingerprint: fingerprints.operationFingerprint(proposal) ?? '',
      presentedAt: DateTime.utc().minus({ minutes: 1 }),
    },
    repositoryError: null,
    lookupFailure: null,
    lookups: [],
  }
  const messages = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }

    override async findPresentedConfirmation(
      _projectId: string,
      _conversationId: string,
      _providerMessageId: string
    ): Promise<PresentedToolConfirmation | null> {
      if (state.repositoryError) throw state.repositoryError
      return state.presented
    }
  })()
  const projectRepository = new ProjectRepository()
  const projects = new (class extends GetProjectAction {
    override async execute() {
      state.lookups.push('project')
      if (state.lookupFailure?.source === 'project') throw state.lookupFailure.error
      return state.project
    }
  })(projectRepository)
  const discoveryContract = new (class extends McpDiscoveryContract {
    async discover() {
      return { status: 'connectionFailed' as const }
    }
  })()
  const discoveryAction = new (class extends DiscoverProjectMcpToolsAction {
    override async execute() {
      state.lookups.push('discovery')
      if (state.lookupFailure?.source === 'discovery') throw state.lookupFailure.error
      return state.discovery
    }
  })(projectRepository, discoveryContract)
  return {
    input,
    state,
    fingerprints,
    action: new ResolveConfirmationBindingAction(messages, projects, discoveryAction, fingerprints),
  }
}

test('binds the exact current proposal after parallel project and tool lookups', async ({
  assert,
}) => {
  const fixture = await createFixture()
  const result = await fixture.action.execute(fixture.input, pending)
  assert.equal(result.status, 'bound')
  if (result.status !== 'bound') return
  assert.equal(result.candidate.operationFingerprint, fixture.state.presented?.operationFingerprint)
  assert.equal(
    result.candidate.expectedFingerprint,
    fixture.fingerprints.fingerprint(result.candidate.proposal)
  )
  assert.equal(
    result.candidate.expiresAt.toMillis(),
    fixture.state.presented?.presentedAt.plus({ minutes: 10 }).toMillis()
  )
  assert.deepEqual(fixture.state.lookups, ['project', 'discovery'])
})

test('returns stale for missing, invalid or future presentations and expired after ten minutes', async ({
  assert,
}) => {
  const missingQuote = await createFixture(false)
  assert.deepEqual(await missingQuote.action.execute(missingQuote.input, pending), {
    status: MessageConfirmationStatus.STALE,
  })
  assert.isEmpty(missingQuote.state.lookups)

  const missing = await createFixture()
  missing.state.presented = null
  assert.deepEqual(await missing.action.execute(missing.input, pending), {
    status: MessageConfirmationStatus.STALE,
  })
  const invalid = await createFixture()
  invalid.state.presented = {
    operationFingerprint: 'a'.repeat(64),
    presentedAt: DateTime.invalid('synthetic invalid date'),
  }
  assert.deepEqual(await invalid.action.execute(invalid.input, pending), {
    status: MessageConfirmationStatus.STALE,
  })
  const future = await createFixture()
  future.state.presented = {
    ...future.state.presented!,
    presentedAt: DateTime.utc().plus({ seconds: 1 }),
  }
  assert.deepEqual(await future.action.execute(future.input, pending), {
    status: MessageConfirmationStatus.STALE,
  })
  assert.isEmpty(future.state.lookups)

  const expired = await createFixture()
  expired.state.presented = {
    ...expired.state.presented!,
    presentedAt: DateTime.utc().minus({ minutes: 10 }),
  }
  assert.deepEqual(await expired.action.execute(expired.input, pending), {
    status: MessageConfirmationStatus.EXPIRED,
  })
  assert.isEmpty(expired.state.lookups)
})

test('returns unavailable for project, endpoint or current tool drift', async ({ assert }) => {
  const inactive = await createFixture()
  inactive.state.project = { ...inactive.state.project!, isActive: false }
  assert.deepEqual(await inactive.action.execute(inactive.input, pending), {
    status: MessageConfirmationStatus.UNAVAILABLE,
  })

  const endpointDrift = await createFixture()
  endpointDrift.state.project = {
    ...endpointDrift.state.project!,
    mcpEndpoint: 'https://mcp.example.test/changed',
  }
  assert.deepEqual(await endpointDrift.action.execute(endpointDrift.input, pending), {
    status: MessageConfirmationStatus.UNAVAILABLE,
  })

  const removedTool = await createFixture()
  removedTool.state.discovery = {
    status: 'ok',
    tools: [],
    endpointFingerprint: removedTool.fingerprints.endpointFingerprint(endpoint) ?? '',
  }
  assert.deepEqual(await removedTool.action.execute(removedTool.input, pending), {
    status: MessageConfirmationStatus.UNAVAILABLE,
  })
})

test('returns mismatch for a changed exact operation and propagates persistence or concurrent lookup rejection', async ({
  assert,
}) => {
  const mismatch = await createFixture()
  mismatch.state.presented = {
    ...mismatch.state.presented!,
    operationFingerprint: 'b'.repeat(64),
  }
  assert.deepEqual(await mismatch.action.execute(mismatch.input, pending), {
    status: MessageConfirmationStatus.MISMATCH,
  })

  const rejected = await createFixture()
  const failure = new Error('Synthetic confirmation lookup failure')
  rejected.state.repositoryError = failure
  await assert.rejects(() => rejected.action.execute(rejected.input, pending), failure.message)

  for (const source of ['project', 'discovery'] as const) {
    const failedLookup = await createFixture()
    const lookupFailure = new Error(`Synthetic ${source} lookup failure`)
    failedLookup.state.lookupFailure = { source, error: lookupFailure }
    await assert.rejects(
      () => failedLookup.action.execute(failedLookup.input, pending),
      lookupFailure.message
    )
    assert.deepEqual(failedLookup.state.lookups, ['project', 'discovery'])
  }
})

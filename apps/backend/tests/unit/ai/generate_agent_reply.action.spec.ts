import { createHash, randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { GenerateAgentReplyAction } from '../../../src/modules/ai/application/actions/generate_agent_reply.action.js'
import { AgentReplyContract } from '../../../src/modules/ai/application/contracts/agent_reply.contract.js'
import type { AgentTurnDto } from '../../../src/modules/ai/application/dtos/agent_turn.dto.js'
import { AgentReplyStatus } from '../../../src/modules/ai/application/enums/agent_reply_status.enum.js'
import { AgentConversationScopeRepository } from '../../../src/modules/ai/infrastructure/repositories/agent_conversation_scope.repository.js'
import type { AgentReplyDto } from '../../../src/modules/ai/application/dtos/agent_reply.dto.js'
import { GenerateAgentReplyDto } from '../../../src/modules/ai/application/dtos/generate_agent_reply.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { GetProjectAction } from '../../../src/modules/projects/application/actions/get_project.action.js'
import { DiscoverProjectMcpToolsAction } from '../../../src/modules/projects/application/actions/discover_project_mcp_tools.action.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'

test('loads trusted project configuration and forwards fresh discovery to the agent', async ({
  assert,
}) => {
  const id = randomUUID()
  const endpoint = 'https://mcp.example.test'
  const project: ProjectDto = {
    id,
    name: 'Fixture',
    isActive: true,
    mcpEndpoint: endpoint,
    config: { agentName: 'Current agent', systemPrompt: 'Current prompt', revision: 3 },
  }
  const projects = new (class extends ProjectRepository {
    override async get(projectId: string): Promise<ProjectDto | null> {
      return projectId === id ? project : null
    }
  })()
  const discovery = new (class extends McpDiscoveryContract {
    override async discover(): Promise<{ status: 'ok'; tools: [] }> {
      return { status: 'ok', tools: [] }
    }
  })()
  let received: AgentTurnDto | undefined
  const scopes = new (class extends AgentConversationScopeRepository {
    override async verify(): Promise<boolean> {
      return true
    }
  })()
  const agent = new (class extends AgentReplyContract {
    override async reply(input: AgentTurnDto): Promise<AgentReplyDto> {
      received = input
      return { status: AgentReplyStatus.TEXT, text: 'answer' }
    }
  })()
  const action = new GenerateAgentReplyAction(
    new GetProjectAction(projects),
    new DiscoverProjectMcpToolsAction(projects, discovery),
    agent,
    scopes
  )
  const scope = {
    projectId: id,
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    threadKey: randomUUID(),
  }

  assert.deepEqual(
    await action.execute(await GenerateAgentReplyDto.from({ text: ' hello ', scope })),
    { status: 'text', text: 'answer' }
  )
  assert.deepEqual(received, {
    scope,
    config: project.config,
    text: 'hello',
    catalog: {
      status: 'ok',
      tools: [],
      endpointFingerprint: createHash('sha256').update(endpoint).digest('hex'),
    },
  })
})

test('fails closed when discovery is unavailable without calling the agent', async ({ assert }) => {
  const id = randomUUID()
  const project: ProjectDto = {
    id,
    name: 'Fixture',
    isActive: true,
    mcpEndpoint: 'https://mcp.example.test',
    config: { agentName: 'Agent', systemPrompt: 'Prompt', revision: 1 },
  }
  const projects = new (class extends ProjectRepository {
    override async get(): Promise<ProjectDto> {
      return project
    }
  })()
  const discovery = new (class extends McpDiscoveryContract {
    override async discover(): Promise<{ status: 'discoveryFailed' }> {
      return { status: 'discoveryFailed' }
    }
  })()
  let called = false
  const scopes = new (class extends AgentConversationScopeRepository {
    override async verify(): Promise<boolean> {
      return true
    }
  })()
  const agent = new (class extends AgentReplyContract {
    override async reply(): Promise<AgentReplyDto> {
      called = true
      return { status: AgentReplyStatus.TEXT, text: 'unexpected' }
    }
  })()
  const action = new GenerateAgentReplyAction(
    new GetProjectAction(projects),
    new DiscoverProjectMcpToolsAction(projects, discovery),
    agent,
    scopes
  )

  assert.deepEqual(
    await action.execute(
      await GenerateAgentReplyDto.from({
        text: 'hello',
        scope: {
          projectId: id,
          channelIdentityId: randomUUID(),
          conversationId: randomUUID(),
          threadKey: randomUUID(),
        },
      })
    ),
    { status: 'discoveryUnavailable' }
  )
  assert.isFalse(called)
})

test('rejects unverified tenancy before MCP discovery or model generation', async ({ assert }) => {
  const id = randomUUID()
  let discoveryCalled = false
  const projects = new (class extends ProjectRepository {
    override async get(): Promise<ProjectDto | null> {
      return null
    }
  })()
  const discoveryContract = new (class extends McpDiscoveryContract {
    override async discover(): Promise<{ status: 'ok'; tools: [] }> {
      discoveryCalled = true
      return { status: 'ok', tools: [] }
    }
  })()
  let modelCalled = false
  const scopes = new (class extends AgentConversationScopeRepository {
    override async verify(): Promise<boolean> {
      return false
    }
  })()
  const agent = new (class extends AgentReplyContract {
    override async reply(): Promise<AgentReplyDto> {
      modelCalled = true
      return { status: AgentReplyStatus.TEXT, text: 'unexpected' }
    }
  })()
  const action = new GenerateAgentReplyAction(
    new GetProjectAction(projects),
    new DiscoverProjectMcpToolsAction(projects, discoveryContract),
    agent,
    scopes
  )

  assert.deepEqual(
    await action.execute(
      await GenerateAgentReplyDto.from({
        text: 'hello',
        scope: {
          projectId: id,
          channelIdentityId: randomUUID(),
          conversationId: randomUUID(),
          threadKey: randomUUID(),
        },
      })
    ),
    { status: 'scopeUnavailable' }
  )
  assert.isFalse(discoveryCalled)
  assert.isFalse(modelCalled)
})

test('requires a structurally valid scope and nonblank message before execution', async ({
  assert,
}) => {
  const scope = {
    projectId: randomUUID(),
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    threadKey: 'persisted-thread',
  }
  await assert.rejects(() => GenerateAgentReplyDto.from({ text: 'hello' }))
  await assert.rejects(() =>
    GenerateAgentReplyDto.from({ text: 'hello', scope: { ...scope, conversationId: 'invalid' } })
  )
  await assert.rejects(() => GenerateAgentReplyDto.from({ text: '   ', scope }))
})

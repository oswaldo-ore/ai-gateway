import { createHash, randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { GenerateAgentReplyAction } from '../../../src/modules/ai/application/actions/generate_agent_reply.action.js'
import {
  AgentReplyContract,
  type AgentTurn,
} from '../../../src/modules/ai/application/contracts/agent_reply.contract.js'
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
  let received: AgentTurn | undefined
  const agent = new (class extends AgentReplyContract {
    override async verifyScope(): Promise<boolean> {
      return true
    }

    override async reply(input: AgentTurn) {
      received = input
      return { status: 'text' as const, text: 'answer' }
    }
  })()
  const action = new GenerateAgentReplyAction(
    new GetProjectAction(projects),
    new DiscoverProjectMcpToolsAction(projects, discovery),
    agent
  )
  const scope = {
    projectId: id,
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    threadKey: randomUUID(),
  }

  assert.deepEqual(
    await action.execute(await GenerateAgentReplyDto.from({ text: ' hello ' }), scope),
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
  const agent = new (class extends AgentReplyContract {
    override async verifyScope(): Promise<boolean> {
      return true
    }

    override async reply() {
      called = true
      return { status: 'text' as const, text: 'unexpected' }
    }
  })()
  const action = new GenerateAgentReplyAction(
    new GetProjectAction(projects),
    new DiscoverProjectMcpToolsAction(projects, discovery),
    agent
  )

  assert.deepEqual(
    await action.execute(await GenerateAgentReplyDto.from({ text: 'hello' }), {
      projectId: id,
      channelIdentityId: randomUUID(),
      conversationId: randomUUID(),
      threadKey: randomUUID(),
    }),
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
  const agent = new (class extends AgentReplyContract {
    override async verifyScope(): Promise<boolean> {
      return false
    }

    override async reply() {
      modelCalled = true
      return { status: 'text' as const, text: 'unexpected' }
    }
  })()
  const action = new GenerateAgentReplyAction(
    new GetProjectAction(projects),
    new DiscoverProjectMcpToolsAction(projects, discoveryContract),
    agent
  )

  assert.deepEqual(
    await action.execute(await GenerateAgentReplyDto.from({ text: 'hello' }), {
      projectId: id,
      channelIdentityId: randomUUID(),
      conversationId: randomUUID(),
      threadKey: randomUUID(),
    }),
    { status: 'scopeUnavailable' }
  )
  assert.isFalse(discoveryCalled)
  assert.isFalse(modelCalled)
})

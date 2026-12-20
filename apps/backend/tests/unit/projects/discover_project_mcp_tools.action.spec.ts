import { DiscoverProjectMcpToolsAction } from '../../../src/modules/projects/application/actions/discover_project_mcp_tools.action.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import type { DiscoveredMcpToolDto } from '../../../src/modules/projects/application/dtos/discovered_mcp_tool.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { test } from '@japa/runner'

const projectId = 'eebc8980-27bf-46de-9be3-8074a4aee395'
const project: ProjectDto = {
  id: projectId,
  name: 'Synthetic project',
  isActive: true,
  mcpEndpoint: 'http://127.0.0.1:4321/mcp',
  config: { agentName: 'Agent', systemPrompt: 'Instructions', model: 'fixture', revision: 1 },
}

test('discovers fresh tools and returns a fingerprint without exposing the endpoint', async ({
  assert,
}) => {
  let calls = 0
  const repository = new (class extends ProjectRepository {
    override async get(id: string): Promise<ProjectDto | null> {
      return id === projectId ? project : null
    }
  })()
  let discoveredTools: readonly DiscoveredMcpToolDto[] = [
    { name: 'fixture-tool', inputSchema: {}, protection: 'protected' },
  ]
  const discovery = new (class extends McpDiscoveryContract {
    override async discover(endpoint: string) {
      calls += 1
      assert.equal(endpoint, project.mcpEndpoint)
      return { status: 'ok' as const, tools: discoveredTools }
    }
  })()
  const action = new DiscoverProjectMcpToolsAction(repository, discovery)
  const dto = await GetProjectDto.from({ id: projectId })
  const first = await action.execute(dto)
  discoveredTools = [{ name: 'updated-tool', inputSchema: {}, protection: 'protected' }]
  const second = await action.execute(dto)

  assert.equal(calls, 2)
  assert.notDeepEqual(first, second)
  assert.equal(first.status, 'ok')
  assert.equal(second.status, 'ok')
  if (first.status !== 'ok' || second.status !== 'ok') {
    throw new Error('Expected successful discovery')
  }
  assert.deepEqual(
    first.tools.map(({ name }) => name),
    ['fixture-tool']
  )
  assert.deepEqual(
    second.tools.map(({ name }) => name),
    ['updated-tool']
  )
  assert.equal(first.endpointFingerprint, second.endpointFingerprint)
  assert.equal(
    first.endpointFingerprint,
    'f2dd3a5779cb13007c3e2939f5294ed9ba17701298a211ee98bd613e5f55134d'
  )
  assert.isFalse(JSON.stringify(first).includes(project.mcpEndpoint ?? ''))
})

test('does not discover a missing or inactive project or an unconfigured endpoint', async ({
  assert,
}) => {
  let calls = 0
  const repository = new (class extends ProjectRepository {
    override async get(id: string): Promise<ProjectDto | null> {
      if (id === 'eebc8980-27bf-46de-9be3-8074a4aee390') return null
      return {
        ...project,
        isActive: id !== 'eebc8980-27bf-46de-9be3-8074a4aee391',
        mcpEndpoint: null,
      }
    }
  })()
  const discovery = new (class extends McpDiscoveryContract {
    override async discover() {
      calls += 1
      return { status: 'ok' as const, tools: [] }
    }
  })()
  const action = new DiscoverProjectMcpToolsAction(repository, discovery)

  assert.equal(
    (await action.execute(await GetProjectDto.from({ id: 'eebc8980-27bf-46de-9be3-8074a4aee390' })))
      .status,
    'projectNotFound'
  )
  assert.equal(
    (await action.execute(await GetProjectDto.from({ id: 'eebc8980-27bf-46de-9be3-8074a4aee391' })))
      .status,
    'projectInactive'
  )
  assert.equal(
    (await action.execute(await GetProjectDto.from({ id: projectId }))).status,
    'endpointNotConfigured'
  )
  assert.equal(calls, 0)
})

test('covers malformed project identifier at the typed DTO ingress', async ({ assert }) => {
  await assert.rejects(() => GetProjectDto.from({ id: 'not-a-uuid' }))
})

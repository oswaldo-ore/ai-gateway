import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import {
  ProjectRepository,
  type ProjectCreation,
} from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

test('creates a project with its initial configuration and propagates persistence failure', async ({
  assert,
}) => {
  const dto = await CreateProjectDto.from({
    name: ' Project ',
    agentName: ' Agent ',
    systemPrompt: '  Keep indentation.\n',
    model: ' fixture-model ',
  })
  const created: ProjectDto = {
    id: randomUUID(),
    name: 'Project',
    isActive: true,
    mcpEndpoint: null,
    config: {
      agentName: 'Agent',
      systemPrompt: '  Keep indentation.\n',
      model: 'fixture-model',
      revision: 1,
    },
  }
  const { config, ...project } = created
  let configFails = false
  const repository = new (class extends ProjectRepository {
    override withCreationTransaction<T>(
      create: (writes: ProjectCreation) => Promise<T>
    ): Promise<T> {
      return create({
        async insertProject(input) {
          assert.deepEqual(input, { name: 'Project', mcpEndpoint: undefined })
          return project
        },
        async insertConfig(projectId, input) {
          assert.equal(projectId, project.id)
          assert.deepEqual(input, {
            agentName: config.agentName,
            systemPrompt: config.systemPrompt,
            model: config.model,
          })
          if (configFails) throw new Error('Configuration could not be persisted')
          return config
        },
        async insertInitialCredential() {
          throw new Error('Creating without provisioning must not issue a credential')
        },
      })
    }
  })()
  const action = new CreateProjectAction(repository)
  assert.deepEqual(await action.execute(dto), created)

  configFails = true
  await assert.rejects(() => action.execute(dto), /Configuration could not be persisted/)
})

test('requires the initial model instead of supplying a default', async ({ assert }) => {
  await assert.rejects(
    () => CreateProjectDto.from({ name: 'Fixture', agentName: 'Agent', systemPrompt: 'Prompt' }),
    ValidationError
  )
})

test('accepts optional HTTP and HTTPS MCP endpoints and rejects invalid URLs', async ({
  assert,
}) => {
  const required = {
    name: 'Fixture',
    agentName: 'Agent',
    systemPrompt: 'Prompt',
    model: 'fixture-model',
  }
  const endpoint = await CreateProjectDto.from({
    ...required,
    mcpEndpoint: '  https://example.test/mcp/path?q=1  ',
  })
  assert.equal(endpoint.mcpEndpoint, 'https://example.test/mcp/path?q=1')
  for (const url of ['http://localhost:8080/mcp', 'http://example.test/mcp']) {
    assert.equal((await CreateProjectDto.from({ ...required, mcpEndpoint: url })).mcpEndpoint, url)
  }
  assert.isNull((await CreateProjectDto.from({ ...required, mcpEndpoint: '   ' })).mcpEndpoint)
  assert.isNull((await CreateProjectDto.from({ ...required, mcpEndpoint: null })).mcpEndpoint)

  for (const malformed of [
    'ftp://example.test/mcp',
    'example.test/mcp',
    'https:///example.test/mcp',
    'https://@example.test/mcp',
    'https://user:secret@example.test/mcp',
    'https://example.test/mcp#',
    'https://example.test/mcp#fragment',
    'https://example.test/a b',
    'https://example.test\\mcp',
    'https://example.test/mcp\u0000',
  ]) {
    await assert.rejects(
      () => CreateProjectDto.from({ ...required, mcpEndpoint: malformed }),
      ValidationError
    )
  }
})

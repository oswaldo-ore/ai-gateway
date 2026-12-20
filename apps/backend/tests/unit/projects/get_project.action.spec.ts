import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { GetProjectAction } from '../../../src/modules/projects/application/actions/get_project.action.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

test('looks up the validated project ID and preserves missing results', async ({ assert }) => {
  const project: ProjectDto = {
    id: randomUUID(),
    name: 'Fixture',
    isActive: true,
    mcpEndpoint: null,
    config: { agentName: 'Agent', systemPrompt: 'Prompt', model: 'fixture-model', revision: 2 },
  }
  const repository = new (class extends ProjectRepository {
    override async get(id: string): Promise<ProjectDto | null> {
      return id === project.id ? project : null
    }
  })()
  const action = new GetProjectAction(repository)

  assert.strictEqual(await action.execute(await GetProjectDto.from({ id: project.id })), project)
  assert.isNull(await action.execute(await GetProjectDto.from({ id: randomUUID() })))
})

test('requires a UUID from the caller', async ({ assert }) => {
  await assert.rejects(() => GetProjectDto.from({ id: 123 }), ValidationError)
})

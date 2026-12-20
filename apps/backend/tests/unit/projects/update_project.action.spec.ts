import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { UpdateProjectAction } from '../../../src/modules/projects/application/actions/update_project.action.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { UpdateProjectDto } from '../../../src/modules/projects/application/dtos/update_project.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

test('passes a false active status to persistence and returns null for a missing project', async ({
  assert,
}) => {
  const project: ProjectDto = {
    id: randomUUID(),
    name: 'Fixture',
    isActive: false,
    mcpEndpoint: null,
    config: { agentName: 'Agent', systemPrompt: 'Prompt', model: 'fixture-model', revision: 2 },
  }
  const repository = new (class extends ProjectRepository {
    override async update(dto: UpdateProjectDto): Promise<ProjectDto | null> {
      assert.isFalse(dto.isActive)
      return dto.id === project.id ? project : null
    }
  })()
  const action = new UpdateProjectAction(repository)

  assert.strictEqual(
    await action.execute(await UpdateProjectDto.from({ id: project.id, isActive: false })),
    project
  )
  assert.isNull(
    await action.execute(await UpdateProjectDto.from({ id: randomUUID(), isActive: false }))
  )
})

test('rejects blank project names even alongside a valid active-status change', async ({
  assert,
}) => {
  await assert.rejects(
    () => UpdateProjectDto.from({ id: randomUUID(), name: '   ', isActive: false }),
    ValidationError
  )
  await assert.rejects(
    () => UpdateProjectDto.from({ id: randomUUID(), name: null, configuration: null }),
    ValidationError
  )
  await assert.rejects(
    () =>
      UpdateProjectDto.from({
        id: randomUUID(),
        name: 'Fixture',
        configuration: { agentName: 'Agent' },
      }),
    ValidationError
  )
  const endpointOnly = await UpdateProjectDto.from({
    id: randomUUID(),
    mcpEndpoint: null,
  })
  assert.isNull(endpointOnly.mcpEndpoint)
  assert.isUndefined(endpointOnly.name)
  assert.isUndefined(endpointOnly.isActive)
  assert.isUndefined(endpointOnly.configuration)
})

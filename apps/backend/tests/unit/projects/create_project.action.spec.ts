import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'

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
    config: {
      agentName: 'Agent',
      systemPrompt: '  Keep indentation.\n',
      model: 'fixture-model',
      revision: 1,
    },
  }
  const repository = new (class extends ProjectRepository {
    override async create(input: CreateProjectDto): Promise<ProjectDto> {
      assert.strictEqual(input, dto)
      return created
    }
  })()
  assert.strictEqual(await new CreateProjectAction(repository).execute(dto), created)

  const failingRepository = new (class extends ProjectRepository {
    override async create(): Promise<ProjectDto> {
      throw new Error('Configuration could not be persisted')
    }
  })()
  await assert.rejects(
    () => new CreateProjectAction(failingRepository).execute(dto),
    /Configuration could not be persisted/
  )
})

test('requires the initial model instead of supplying a default', async ({ assert }) => {
  await assert.rejects(
    () => CreateProjectDto.from({ name: 'Fixture', agentName: 'Agent', systemPrompt: 'Prompt' }),
    ValidationError
  )
})

import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { UpdateProjectConfigAction } from '../../../src/modules/projects/application/actions/update_project_config.action.js'
import type { ProjectConfigDto } from '../../../src/modules/projects/application/dtos/project_config.dto.js'
import { UpdateProjectConfigDto } from '../../../src/modules/projects/application/dtos/update_project_config.dto.js'
import { ProjectConfigRepository } from '../../../src/modules/projects/infrastructure/repositories/project_config.repository.js'

test('returns the persisted configuration revision and preserves a missing configuration', async ({
  assert,
}) => {
  const projectId = randomUUID()
  const fields = {
    agentName: 'Agent',
    systemPrompt: '  Keep the prompt.\n',
  }
  const persisted: ProjectConfigDto = { ...fields, revision: 4 }
  const repository = new (class extends ProjectConfigRepository {
    override async replace(dto: UpdateProjectConfigDto): Promise<ProjectConfigDto | null> {
      assert.equal(dto.systemPrompt, fields.systemPrompt)
      return dto.projectId === projectId ? persisted : null
    }
  })()
  const action = new UpdateProjectConfigAction(repository)

  assert.strictEqual(
    await action.execute(await UpdateProjectConfigDto.from({ ...fields, projectId })),
    persisted
  )
  assert.isNull(
    await action.execute(await UpdateProjectConfigDto.from({ ...fields, projectId: randomUUID() }))
  )
})

test('rejects an agent name longer than the persisted configuration allows', async ({
  assert,
}) => {
  await assert.rejects(
    () =>
      UpdateProjectConfigDto.from({
        projectId: randomUUID(),
        agentName: 'x'.repeat(101),
        systemPrompt: 'Prompt',
      }),
    ValidationError
  )
})

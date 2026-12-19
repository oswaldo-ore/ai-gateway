import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { ListProjectTokenAction } from '../../../src/modules/projects/application/actions/list_project_token.action.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import type { ProjectTokenStatusDto } from '../../../src/modules/projects/application/dtos/project_token_status.dto.js'
import { ProjectTokenRepository } from '../../../src/modules/projects/infrastructure/repositories/project_token.repository.js'

test('returns only the integration status for the requested project', async ({ assert }) => {
  const projectId = randomUUID()
  const status: ProjectTokenStatusDto = {
    projectId,
    name: 'Fixture',
    isActive: false,
    hasToken: true,
  }
  const repository = new (class extends ProjectTokenRepository {
    override async status(id: string): Promise<ProjectTokenStatusDto | null> {
      return id === projectId ? status : null
    }
  })()
  const action = new ListProjectTokenAction(repository)
  assert.deepEqual(await action.execute(await GetProjectDto.from({ id: projectId })), status)
  assert.isNull(await action.execute(await GetProjectDto.from({ id: randomUUID() })))
  await assert.rejects(() => GetProjectDto.from({ id: 'invalid' }), ValidationError)
})

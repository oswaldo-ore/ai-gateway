import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { AuthenticateProjectAction } from '../../../src/modules/projects/application/actions/authenticate_project.action.js'
import { AuthenticateProjectDto } from '../../../src/modules/projects/application/dtos/authenticate_project.dto.js'
import type { AuthenticatedProjectDto } from '../../../src/modules/projects/application/dtos/authenticated_project.dto.js'
import { ProjectTokenRepository } from '../../../src/modules/projects/infrastructure/repositories/project_token.repository.js'

test('returns only the trusted identity or the credential failure classification', async ({
  assert,
}) => {
  const id = randomUUID()
  const active = `agt_${'A'.repeat(43)}`
  const disabled = `agt_${'B'.repeat(43)}`
  const repository = new (class extends ProjectTokenRepository {
    override async authenticate(dto: AuthenticateProjectDto): Promise<AuthenticatedProjectDto> {
      if (dto.secret === active) return { id }
      return { status: dto.secret === disabled ? 'forbidden' : 'unauthorized' }
    }
  })()
  const action = new AuthenticateProjectAction(repository)
  assert.deepEqual(
    await action.execute(
      await AuthenticateProjectDto.from({ secret: active, projectId: randomUUID() })
    ),
    { id }
  )
  assert.deepEqual(await action.execute(await AuthenticateProjectDto.from({ secret: disabled })), {
    status: 'forbidden',
  })
  assert.deepEqual(
    await action.execute(await AuthenticateProjectDto.from({ secret: `agt_${'C'.repeat(43)}` })),
    { status: 'unauthorized' }
  )
  await assert.rejects(
    () => AuthenticateProjectDto.from({ secret: `Bearer ${active}` }),
    ValidationError
  )
})

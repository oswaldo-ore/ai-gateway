import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { RevokeProjectTokenAction } from '../../../src/modules/projects/application/actions/revoke_project_token.action.js'
import { RevokeProjectTokenDto } from '../../../src/modules/projects/application/dtos/revoke_project_token.dto.js'
import { ProjectTokenRepository } from '../../../src/modules/projects/infrastructure/repositories/project_token.repository.js'

test('preserves success for an existing project and false for a missing project', async ({
  assert,
}) => {
  const projectId = randomUUID()
  const repository = new (class extends ProjectTokenRepository {
    override async revoke(dto: RevokeProjectTokenDto): Promise<boolean> {
      return dto.projectId === projectId
    }
  })()
  const action = new RevokeProjectTokenAction(repository)
  assert.isTrue(await action.execute(await RevokeProjectTokenDto.from({ projectId })))
  assert.isFalse(
    await action.execute(await RevokeProjectTokenDto.from({ projectId: randomUUID() }))
  )
  await assert.rejects(() => RevokeProjectTokenDto.from({ projectId: 'invalid' }), ValidationError)
})

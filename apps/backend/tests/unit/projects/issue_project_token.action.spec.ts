import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { IssueProjectTokenAction } from '../../../src/modules/projects/application/actions/issue_project_token.action.js'
import { IssueProjectTokenDto } from '../../../src/modules/projects/application/dtos/issue_project_token.dto.js'
import type { ProjectTokenDto } from '../../../src/modules/projects/application/dtos/project_token.dto.js'
import { ProjectTokenRepository } from '../../../src/modules/projects/infrastructure/repositories/project_token.repository.js'

test('returns conflicts for issue and the new secret for rotation', async ({ assert }) => {
  const projectId = randomUUID()
  const secret = `agt_${'A'.repeat(43)}`
  const repository = new (class extends ProjectTokenRepository {
    override async issue(dto: IssueProjectTokenDto): Promise<ProjectTokenDto> {
      assert.equal(dto.projectId, projectId)
      return dto.mode === 'rotate'
        ? { status: 'issued', projectId, secret }
        : { status: 'conflict', projectId }
    }
  })()
  const action = new IssueProjectTokenAction(repository)
  assert.deepEqual(
    await action.execute(await IssueProjectTokenDto.from({ projectId, mode: 'issue' })),
    { status: 'conflict', projectId }
  )
  assert.deepEqual(
    await action.execute(await IssueProjectTokenDto.from({ projectId, mode: 'rotate' })),
    { status: 'issued', projectId, secret }
  )
  await assert.rejects(
    () => IssueProjectTokenDto.from({ projectId, mode: 'replace' }),
    ValidationError
  )
})

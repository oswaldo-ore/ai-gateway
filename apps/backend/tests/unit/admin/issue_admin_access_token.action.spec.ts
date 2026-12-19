import { errors } from '@adonisjs/auth'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { IssueAdminAccessTokenAction } from '../../../src/modules/admin/application/actions/issue_admin_access_token.action.js'
import type { AdminAccessTokenDto } from '../../../src/modules/admin/application/dtos/admin_access_token.dto.js'
import { AdminCredentialsDto } from '../../../src/modules/admin/application/dtos/admin_credentials.dto.js'
import { AdminAccessTokenRepository } from '../../../src/modules/admin/infrastructure/repositories/admin_access_token.repository.js'

test('returns the issued token and propagates invalid credentials', async ({ assert }) => {
  const email = 'Admin@example.test'
  const result: AdminAccessTokenDto = {
    token: 'synthetic-token',
    user: {
      id: 1,
      fullName: 'Gateway Admin',
      email,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: null,
      initials: 'GA',
    },
  }
  const repository = new (class extends AdminAccessTokenRepository {
    override async issue(dto: AdminCredentialsDto): Promise<AdminAccessTokenDto> {
      assert.equal(dto.email, email)
      if (dto.password !== 'test-password') throw new errors.E_INVALID_CREDENTIALS()
      return result
    }
  })()
  const action = new IssueAdminAccessTokenAction(repository)

  const credentials = await AdminCredentialsDto.from({ email, password: 'test-password' })
  assert.deepEqual(await action.execute(credentials), result)
  const rejected = await AdminCredentialsDto.from({ email, password: 'wrong' })
  await assert.rejects(() => action.execute(rejected), errors.E_INVALID_CREDENTIALS)
  await assert.rejects(
    () => AdminCredentialsDto.from({ email: 'invalid', password: 'test-password' }),
    ValidationError
  )
  await assert.rejects(() => AdminCredentialsDto.from({ email }), ValidationError)
})

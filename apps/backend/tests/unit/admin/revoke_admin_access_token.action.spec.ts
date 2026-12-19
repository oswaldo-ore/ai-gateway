import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { RevokeAdminAccessTokenAction } from '../../../src/modules/admin/application/actions/revoke_admin_access_token.action.js'
import { RevokeAdminAccessTokenDto } from '../../../src/modules/admin/application/dtos/revoke_admin_access_token.dto.js'
import { AdminAccessTokenRepository } from '../../../src/modules/admin/infrastructure/repositories/admin_access_token.repository.js'

test('revokes only the current identifier for the authenticated administrator', async ({
  assert,
}) => {
  const revoked: Array<[number, string | number]> = []
  const repository = new (class extends AdminAccessTokenRepository {
    override async revoke(dto: RevokeAdminAccessTokenDto): Promise<void> {
      revoked.push([dto.adminId, dto.identifier])
    }
  })()
  const action = new RevokeAdminAccessTokenAction(repository)

  await action.execute(await RevokeAdminAccessTokenDto.from({ adminId: 1, identifier: 42 }))
  await action.execute(await RevokeAdminAccessTokenDto.from({ adminId: 2, identifier: '043' }))
  assert.deepEqual(revoked, [
    [1, 42],
    [2, '043'],
  ])
  await assert.rejects(
    () => RevokeAdminAccessTokenDto.from({ adminId: 1, identifier: true }),
    ValidationError
  )
  await assert.rejects(
    () => RevokeAdminAccessTokenDto.from({ adminId: '1', identifier: 42 }),
    ValidationError
  )
})

import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { IssueAdminAccessTokenAction } from '../../src/modules/admin/application/actions/issue_admin_access_token.action.js'
import { RevokeAdminAccessTokenAction } from '../../src/modules/admin/application/actions/revoke_admin_access_token.action.js'
import { AdminCredentialsDto } from '../../src/modules/admin/application/dtos/admin_credentials.dto.js'
import { RevokeAdminAccessTokenDto } from '../../src/modules/admin/application/dtos/revoke_admin_access_token.dto.js'

@inject()
export default class AccessTokensController {
  constructor(
    private readonly issueToken: IssueAdminAccessTokenAction,
    private readonly revokeToken: RevokeAdminAccessTokenAction
  ) {}

  async store({ request, serialize }: HttpContext) {
    const dto = await AdminCredentialsDto.from(request.all())
    return serialize(await this.issueToken.execute(dto))
  }

  async destroy({ auth }: HttpContext) {
    const user = auth.getUserOrFail()
    if (user.currentAccessToken) {
      const dto = await RevokeAdminAccessTokenDto.from({
        adminId: user.id,
        identifier: user.currentAccessToken.identifier,
      })
      await this.revokeToken.execute(dto)
    }

    return {
      message: 'Logged out successfully',
    }
  }
}

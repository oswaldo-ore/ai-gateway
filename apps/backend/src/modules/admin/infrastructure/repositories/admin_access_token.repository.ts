import User from '#models/user'
import type { AdminAccessTokenDto } from '../../application/dtos/admin_access_token.dto.js'
import type { AdminCredentialsDto } from '../../application/dtos/admin_credentials.dto.js'
import type { RevokeAdminAccessTokenDto } from '../../application/dtos/revoke_admin_access_token.dto.js'

export class AdminAccessTokenRepository {
  async issue(dto: AdminCredentialsDto): Promise<AdminAccessTokenDto> {
    const user = await User.verifyCredentials(dto.email, dto.password)
    const token = await User.accessTokens.create(user)

    return {
      token: token.value!.release(),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt.toISO(),
        updatedAt: user.updatedAt?.toISO() ?? null,
        initials: user.initials,
      },
    }
  }

  async revoke(dto: RevokeAdminAccessTokenDto): Promise<void> {
    const user = await User.find(dto.adminId)
    if (user) await User.accessTokens.delete(user, dto.identifier)
  }
}

import { inject } from '@adonisjs/core'
import { AdminAccessTokenRepository } from '../../infrastructure/repositories/admin_access_token.repository.js'
import type { RevokeAdminAccessTokenDto } from '../dtos/revoke_admin_access_token.dto.js'

@inject()
export class RevokeAdminAccessTokenAction {
  constructor(private readonly tokens: AdminAccessTokenRepository) {}

  execute(dto: RevokeAdminAccessTokenDto): Promise<void> {
    return this.tokens.revoke(dto)
  }
}

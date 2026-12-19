import { inject } from '@adonisjs/core'
import { AdminAccessTokenRepository } from '../../infrastructure/repositories/admin_access_token.repository.js'
import type { AdminAccessTokenDto } from '../dtos/admin_access_token.dto.js'
import type { AdminCredentialsDto } from '../dtos/admin_credentials.dto.js'

@inject()
export class IssueAdminAccessTokenAction {
  constructor(private readonly tokens: AdminAccessTokenRepository) {}

  execute(dto: AdminCredentialsDto): Promise<AdminAccessTokenDto> {
    return this.tokens.issue(dto)
  }
}

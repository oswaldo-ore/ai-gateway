import { inject } from '@adonisjs/core'
import { ProjectTokenRepository } from '../../infrastructure/repositories/project_token.repository.js'
import type { RevokeProjectTokenDto } from '../dtos/revoke_project_token.dto.js'

@inject()
export class RevokeProjectTokenAction {
  constructor(private readonly tokens: ProjectTokenRepository) {}

  execute(dto: RevokeProjectTokenDto): Promise<boolean> {
    return this.tokens.revoke(dto)
  }
}

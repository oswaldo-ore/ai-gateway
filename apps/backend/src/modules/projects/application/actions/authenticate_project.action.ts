import { inject } from '@adonisjs/core'
import { ProjectTokenRepository } from '../../infrastructure/repositories/project_token.repository.js'
import type { AuthenticateProjectDto } from '../dtos/authenticate_project.dto.js'
import type { AuthenticatedProjectDto } from '../dtos/authenticated_project.dto.js'

@inject()
export class AuthenticateProjectAction {
  constructor(private readonly tokens: ProjectTokenRepository) {}

  execute(dto: AuthenticateProjectDto): Promise<AuthenticatedProjectDto> {
    return this.tokens.authenticate(dto)
  }
}

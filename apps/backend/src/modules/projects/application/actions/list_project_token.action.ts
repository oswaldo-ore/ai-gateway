import { inject } from '@adonisjs/core'
import { ProjectTokenRepository } from '../../infrastructure/repositories/project_token.repository.js'
import type { GetProjectDto } from '../dtos/get_project.dto.js'
import type { ProjectTokenStatusDto } from '../dtos/project_token_status.dto.js'

@inject()
export class ListProjectTokenAction {
  constructor(private readonly tokens: ProjectTokenRepository) {}

  execute(dto: GetProjectDto): Promise<ProjectTokenStatusDto | null> {
    return this.tokens.status(dto.id)
  }
}

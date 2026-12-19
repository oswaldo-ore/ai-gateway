import { inject } from '@adonisjs/core'
import { ProjectConfigRepository } from '../../infrastructure/repositories/project_config.repository.js'
import type { ProjectConfigDto } from '../dtos/project_config.dto.js'
import type { UpdateProjectConfigDto } from '../dtos/update_project_config.dto.js'

@inject()
export class UpdateProjectConfigAction {
  constructor(private readonly configs: ProjectConfigRepository) {}

  execute(dto: UpdateProjectConfigDto): Promise<ProjectConfigDto | null> {
    return this.configs.replace(dto)
  }
}

import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
import type { ProjectDto } from '../dtos/project.dto.js'
import type { UpdateProjectDto } from '../dtos/update_project.dto.js'

@inject()
export class UpdateProjectAction {
  constructor(private readonly projects: ProjectRepository) {}

  execute(dto: UpdateProjectDto): Promise<ProjectDto | null> {
    return this.projects.update(dto)
  }
}

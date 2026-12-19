import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
import type { GetProjectDto } from '../dtos/get_project.dto.js'
import type { ProjectDto } from '../dtos/project.dto.js'

@inject()
export class GetProjectAction {
  constructor(private readonly projects: ProjectRepository) {}

  execute(dto: GetProjectDto): Promise<ProjectDto | null> {
    return this.projects.get(dto.id)
  }
}

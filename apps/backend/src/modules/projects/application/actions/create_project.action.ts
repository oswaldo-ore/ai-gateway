import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
import type { CreateProjectDto } from '../dtos/create_project.dto.js'
import type { ProjectDto } from '../dtos/project.dto.js'

@inject()
export class CreateProjectAction {
  constructor(private readonly projects: ProjectRepository) {}

  execute(dto: CreateProjectDto): Promise<ProjectDto> {
    return this.projects.create(dto)
  }
}

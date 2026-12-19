import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
import type { CreateProjectDto } from '../dtos/create_project.dto.js'
import type { ProvisionedProjectDto } from '../dtos/provisioned_project.dto.js'

@inject()
export class ProvisionProjectAction {
  constructor(private readonly projects: ProjectRepository) {}

  execute(dto: CreateProjectDto): Promise<ProvisionedProjectDto> {
    return this.projects.provision(dto)
  }
}

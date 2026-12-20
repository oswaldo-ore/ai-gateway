import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
import type { CreateProjectDto } from '../dtos/create_project.dto.js'
import type { ProvisionedProjectDto } from '../dtos/provisioned_project.dto.js'
import { CreateProjectAction } from './create_project.action.js'

@inject()
export class ProvisionProjectAction {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly createProject: CreateProjectAction
  ) {}

  execute(dto: CreateProjectDto): Promise<ProvisionedProjectDto> {
    return this.projects.withCreationTransaction(async (writes) => {
      const project = await this.createProject.execute(dto, writes)
      const secret = await writes.insertInitialCredential(project.id)
      return { project, secret }
    })
  }
}

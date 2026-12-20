import { inject } from '@adonisjs/core'
import {
  ProjectRepository,
  type ProjectCreation,
} from '../../infrastructure/repositories/project.repository.js'
import type { CreateProjectDto } from '../dtos/create_project.dto.js'
import type { ProjectDto } from '../dtos/project.dto.js'

@inject()
export class CreateProjectAction {
  constructor(private readonly projects: ProjectRepository) {}

  execute(dto: CreateProjectDto, writes?: ProjectCreation): Promise<ProjectDto> {
    if (writes) return this.create(dto, writes)
    return this.projects.withCreationTransaction((transaction) => this.create(dto, transaction))
  }

  private async create(
    { name, mcpEndpoint, agentName, systemPrompt, model }: CreateProjectDto,
    writes: ProjectCreation
  ): Promise<ProjectDto> {
    const project = await writes.insertProject({ name, mcpEndpoint })
    const config = await writes.insertConfig(project.id, { agentName, systemPrompt, model })
    return { ...project, config }
  }
}

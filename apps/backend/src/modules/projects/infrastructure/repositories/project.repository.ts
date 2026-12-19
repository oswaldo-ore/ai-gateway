import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { CreateProjectDto } from '../../application/dtos/create_project.dto.js'
import type { ProjectDto } from '../../application/dtos/project.dto.js'
import type { ProvisionedProjectDto } from '../../application/dtos/provisioned_project.dto.js'
import type { UpdateProjectDto } from '../../application/dtos/update_project.dto.js'
import Project from '../models/project.model.js'
import type ProjectConfig from '../models/project_config.model.js'
import ProjectToken from '../models/project_token.model.js'
import { generateProjectToken, hashProjectToken } from '../security/project_token_credentials.js'

export class ProjectRepository {
  async create(dto: CreateProjectDto): Promise<ProjectDto> {
    return db.transaction((trx) => this.createWithConfig(dto, trx))
  }

  async provision(dto: CreateProjectDto): Promise<ProvisionedProjectDto> {
    return db.transaction(async (trx) => {
      const project = await this.createWithConfig(dto, trx)
      const secret = generateProjectToken()
      await ProjectToken.create(
        { projectId: project.id, tokenHash: hashProjectToken(secret), expiresAt: null },
        { client: trx }
      )
      return { project, secret }
    })
  }

  private async createWithConfig(
    dto: CreateProjectDto,
    trx: TransactionClientContract
  ): Promise<ProjectDto> {
    const project = await Project.create({ name: dto.name, isActive: true }, { client: trx })
    const config = await project.related('config').create({
      agentName: dto.agentName,
      systemPrompt: dto.systemPrompt,
      model: dto.model,
      revision: 1,
    })
    return this.toDto(project, config)
  }

  async get(id: string): Promise<ProjectDto | null> {
    const project = await Project.query().where('id', id).preload('config').first()
    return project ? this.toDto(project, project.config) : null
  }

  async update(dto: UpdateProjectDto): Promise<ProjectDto | null> {
    const project = await Project.find(dto.id)
    if (!project) return null

    if (dto.name !== undefined) project.name = dto.name
    if (dto.isActive !== undefined) project.isActive = dto.isActive
    await project.save()
    await project.load('config')
    return this.toDto(project, project.config)
  }

  private toDto(project: Project, config: ProjectConfig | null): ProjectDto {
    if (!config) throw new Error('Project is missing its required configuration.')

    return {
      id: project.id,
      name: project.name,
      isActive: project.isActive,
      config: {
        agentName: config.agentName,
        systemPrompt: config.systemPrompt,
        model: config.model,
        revision: config.revision,
      },
    }
  }
}

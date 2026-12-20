import db from '@adonisjs/lucid/services/db'
import type { CreateProjectDto } from '../../application/dtos/create_project.dto.js'
import type { ProjectDto } from '../../application/dtos/project.dto.js'
import type { UpdateProjectDto } from '../../application/dtos/update_project.dto.js'
import type { ProjectConfigDto } from '../../application/dtos/project_config.dto.js'
import { AIProvider } from '../../application/enums/ai_provider.enum.js'
import Project from '../models/project.model.js'
import ProjectConfig from '../models/project_config.model.js'
import ProjectToken from '../models/project_token.model.js'
import { ProjectConfigRepository } from './project_config.repository.js'
import { generateProjectToken, hashProjectToken } from '../security/project_token_credentials.js'

export type ProjectCreation = {
  insertProject(
    input: Pick<CreateProjectDto, 'name' | 'mcpEndpoint'>
  ): Promise<Omit<ProjectDto, 'config'>>
  insertConfig(
    projectId: string,
    input: Pick<CreateProjectDto, 'agentName' | 'systemPrompt'>
  ): Promise<ProjectConfigDto>
  insertInitialCredential(projectId: string): Promise<string>
}

export class ProjectRepository {
  private readonly configs = new ProjectConfigRepository()

  withCreationTransaction<T>(create: (writes: ProjectCreation) => Promise<T>): Promise<T> {
    return db.transaction((trx) =>
      create({
        async insertProject({ name, mcpEndpoint }) {
          const project = await Project.create(
            { name, isActive: true, mcpEndpoint: mcpEndpoint ?? null },
            { client: trx }
          )
          return {
            id: project.id,
            name: project.name,
            isActive: project.isActive,
            mcpEndpoint: project.mcpEndpoint,
          }
        },
        async insertConfig(projectId, { agentName, systemPrompt }) {
          const config = await ProjectConfig.create(
            { projectId, agentName, systemPrompt, provider: AIProvider.GEMINI, revision: 1 },
            { client: trx }
          )
          return {
            agentName: config.agentName,
            systemPrompt: config.systemPrompt,
            revision: config.revision,
          }
        },
        async insertInitialCredential(projectId) {
          const secret = generateProjectToken()
          await ProjectToken.create(
            { projectId, tokenHash: hashProjectToken(secret), expiresAt: null },
            { client: trx }
          )
          return secret
        },
      })
    )
  }

  async get(id: string): Promise<ProjectDto | null> {
    const project = await Project.query().where('id', id).preload('config').first()
    return project ? this.toDto(project, project.config) : null
  }

  async update(dto: UpdateProjectDto): Promise<ProjectDto | null> {
    return db.transaction(async (trx) => {
      const project = await Project.query({ client: trx }).where('id', dto.id).forUpdate().first()
      if (!project) return null
      if (dto.name !== undefined) project.name = dto.name
      if (dto.isActive !== undefined) project.isActive = dto.isActive
      if (dto.mcpEndpoint !== undefined) project.mcpEndpoint = dto.mcpEndpoint
      await project.save()
      if (dto.configuration !== undefined) {
        const config = await this.configs.replaceIfChanged(dto.id, dto.configuration, trx)
        if (!config) throw new Error('Project is missing its required configuration.')
        return this.toDto(project, config)
      } else {
        await project.load('config', (query) => query.useTransaction(trx))
      }
      return this.toDto(project, project.config)
    })
  }

  private toDto(project: Project, config: ProjectConfigDto | null): ProjectDto {
    if (!config) throw new Error('Project is missing its required configuration.')

    return {
      id: project.id,
      name: project.name,
      isActive: project.isActive,
      mcpEndpoint: project.mcpEndpoint,
      config: {
        agentName: config.agentName,
        systemPrompt: config.systemPrompt,
        revision: config.revision,
      },
    }
  }
}

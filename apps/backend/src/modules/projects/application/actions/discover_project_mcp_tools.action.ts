import { inject } from '@adonisjs/core'
import { createHash } from 'node:crypto'
import { McpDiscoveryContract } from '../contracts/mcp_discovery.contract.js'
import type { GetProjectDto } from '../dtos/get_project.dto.js'
import type { ProjectMcpDiscoveryDto } from '../dtos/project_mcp_discovery.dto.js'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'

const discoveryErrors = {
  connectionFailed: 'No pudimos conectar con el servidor MCP. Inténtalo de nuevo más tarde.',
  initializationFailed: 'No fue posible inicializar el servidor MCP.',
  discoveryFailed: 'No fue posible descubrir las herramientas.',
}

@inject()
export class DiscoverProjectMcpToolsAction {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly discovery: McpDiscoveryContract
  ) {}

  async execute(dto: GetProjectDto): Promise<ProjectMcpDiscoveryDto> {
    const project = await this.projects.get(dto.id)
    if (!project) return { status: 'projectNotFound', message: 'No se encontró el proyecto.' }
    if (!project.isActive) {
      return { status: 'projectInactive', message: 'El proyecto está inactivo.' }
    }
    if (project.mcpEndpoint === null) {
      return {
        status: 'endpointNotConfigured',
        message: 'El proyecto no tiene un endpoint MCP configurado.',
      }
    }

    const endpoint = project.mcpEndpoint
    const result = await this.discovery.discover(endpoint)
    if (result.status === 'authorizationRequired') {
      return { ...result, message: 'El servidor MCP requiere autorización.' }
    }
    if (result.status !== 'ok') {
      return { status: result.status, message: discoveryErrors[result.status] }
    }

    return {
      status: 'ok',
      tools: result.tools,
      endpointFingerprint: createHash('sha256').update(endpoint).digest('hex'),
    }
  }
}

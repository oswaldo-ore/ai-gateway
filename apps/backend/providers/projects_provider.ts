import type { ApplicationService } from '@adonisjs/core/types'
import { McpDiscoveryContract } from '../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import env from '#start/env'
import { MastraMcpClient } from '../src/modules/projects/infrastructure/clients/mastra_mcp.client.js'

export default class ProjectsProvider {
  constructor(protected readonly app: ApplicationService) {}

  register() {
    this.app.container.bind(
      McpDiscoveryContract,
      () => new MastraMcpClient(env.get('NODE_ENV') === 'development')
    )
  }
}

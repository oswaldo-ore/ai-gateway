import type { ApplicationService } from '@adonisjs/core/types'
import env from '#start/env'
import { AgentToolDispatchContract } from '../src/modules/ai/api.js'
import { McpToolTransportContract } from '../src/modules/mcp/application/contracts/mcp_tool_transport.contract.js'
import { GatewayAgentToolDispatchAdapter } from '../src/modules/mcp/infrastructure/adapters/gateway_agent_tool_dispatch.adapter.js'
import { MastraMcpAdapter } from '../src/modules/mcp/infrastructure/adapters/mastra_mcp.adapter.js'
import { MastraMcpClient } from '../src/modules/projects/api.js'

export default class McpProvider {
  constructor(private readonly app: ApplicationService) {}

  register(): void {
    this.app.container.singleton(
      McpToolTransportContract,
      () => new MastraMcpAdapter(new MastraMcpClient(env.get('NODE_ENV') === 'development'))
    )
    this.app.container.singleton(AgentToolDispatchContract, () =>
      this.app.container.make(GatewayAgentToolDispatchAdapter)
    )
  }
}

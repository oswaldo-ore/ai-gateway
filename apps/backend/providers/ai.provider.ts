import type { ApplicationService } from '@adonisjs/core/types'
import logger from '@adonisjs/core/services/logger'
import aiConfig from '#config/ai'
import { postgresConnection } from '#config/database'
import { AgentToolDispatchContract } from '../src/modules/ai/api.js'
import { AgentProposalContract } from '../src/modules/ai/application/contracts/agent_proposal.contract.js'
import { ApproveAgentProposalContract } from '../src/modules/ai/application/contracts/approve_agent_proposal.contract.js'
import { AgentReplyContract } from '../src/modules/ai/application/contracts/agent_reply.contract.js'
import { MastraAgentAdapter } from '../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'
import { resolveMastraGeneration } from '../src/modules/ai/infrastructure/mappers/mastra_provider.mapper.js'

export default class AiProvider {
  constructor(private readonly app: ApplicationService) {}

  register(): void {
    const generation = resolveMastraGeneration(aiConfig)
    let adapter: MastraAgentAdapter | undefined
    this.app.container.singleton(MastraAgentAdapter, async () => {
      const dispatch = await this.app.container.make(AgentToolDispatchContract)
      adapter = new MastraAgentAdapter(
        {
          id: 'gateway-ai',
          ...postgresConnection,
          schemaName: 'mastra',
        },
        generation,
        dispatch
      )
      return adapter
    })
    const resolveAdapter = () => this.app.container.make(MastraAgentAdapter)
    this.app.container.singleton(AgentReplyContract, resolveAdapter)
    this.app.container.singleton(AgentProposalContract, resolveAdapter)
    this.app.container.singleton(ApproveAgentProposalContract, resolveAdapter)
    this.app.terminating(async () => {
      try {
        await adapter?.close()
      } catch {
        logger.error('Mastra storage shutdown failed')
      }
    })
  }
}

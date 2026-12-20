import type { ApplicationService } from '@adonisjs/core/types'
import logger from '@adonisjs/core/services/logger'
import env from '#start/env'
import { AgentReplyContract } from '../src/modules/ai/application/contracts/agent_reply.contract.js'
import { MastraAgentAdapter } from '../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'

export default class AiProvider {
  constructor(private readonly app: ApplicationService) {}

  register(): void {
    let adapter: MastraAgentAdapter | undefined
    this.app.container.singleton(AgentReplyContract, () => {
      adapter = new MastraAgentAdapter(
        {
          id: 'gateway-ai',
          host: env.get('DB_HOST'),
          port: env.get('DB_PORT'),
          user: env.get('DB_USER'),
          password: env.get('DB_PASSWORD'),
          database: env.get('DB_DATABASE'),
          schemaName: 'mastra',
        },
        env.get('GOOGLE_API_KEY')?.release()
      )
      return adapter
    })
    this.app.terminating(async () => {
      try {
        await adapter?.close()
      } catch {
        logger.error('Mastra storage shutdown failed')
      }
    })
  }
}

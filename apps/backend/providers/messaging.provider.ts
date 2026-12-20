import type { ApplicationService } from '@adonisjs/core/types'
import logger from '@adonisjs/core/services/logger'
import { WhatsappInboundQueue } from '../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'

export default class MessagingProvider {
  private queue: WhatsappInboundQueue | undefined

  constructor(private readonly app: ApplicationService) {}

  register() {
    this.app.container.singleton(WhatsappInboundQueue, () => {
      this.queue = new WhatsappInboundQueue()
      return this.queue
    })
  }

  async ready(): Promise<void> {
    this.app.terminating(async () => {
      if (!this.queue) return
      try {
        await this.queue.stop()
      } catch {
        logger.error(
          { operation: 'whatsapp_inbound_queue' },
          'Inbound message queue shutdown failed'
        )
      }
    })
    if (this.app.getEnvironment() !== 'web') return
    this.queue = await this.app.container.make(WhatsappInboundQueue)
    await this.queue.ensureReady()
  }
}

import type { ApplicationService } from '@adonisjs/core/types'
import logger from '@adonisjs/core/services/logger'
import { WhatsappInboundQueue } from '../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'

export default class MessagingProvider {
  constructor(private readonly app: ApplicationService) {}

  register() {
    let queue: WhatsappInboundQueue | undefined
    this.app.container.singleton(WhatsappInboundQueue, () => {
      queue = new WhatsappInboundQueue()
      return queue
    })
    this.app.terminating(async () => {
      if (!queue) return
      try {
        await queue.stop()
      } catch {
        logger.error(
          { operation: 'whatsapp_inbound_queue' },
          'Inbound message queue shutdown failed'
        )
      }
    })
  }
}

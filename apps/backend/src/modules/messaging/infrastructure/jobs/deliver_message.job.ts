import { inject } from '@adonisjs/core'
import logger from '@adonisjs/core/services/logger'
import { errors } from '@vinejs/vine'
import { DeliverMessageAction } from '../../application/actions/deliver_message.action.js'
import { DeliverMessageDto } from '../../application/dtos/deliver_message.dto.js'
import type { OutboundWhatsappMessageJob } from '../queues/whatsapp_inbound.queue.js'

@inject()
export class DeliverMessageJob {
  constructor(private readonly action: DeliverMessageAction) {}

  async handle(payload: OutboundWhatsappMessageJob): Promise<void> {
    let dto: Awaited<ReturnType<typeof DeliverMessageDto.from>>
    try {
      dto = await DeliverMessageDto.from(payload)
    } catch (error) {
      if (!(error instanceof errors.E_VALIDATION_ERROR)) throw error
      logger.warn(
        { operation: 'deliver_outbound_message', outcome: 'invalid_payload' },
        'Rejected malformed outbound message job'
      )
      return
    }
    await this.action.execute(dto)
  }
}

import { inject } from '@adonisjs/core'
import logger from '@adonisjs/core/services/logger'
import { errors } from '@vinejs/vine'
import { ProcessMessageAction } from '../../application/actions/process_message.action.js'
import { ProcessMessageDto } from '../../application/dtos/process_message.dto.js'
import { InboundClaimStatus } from '../../application/enums/inbound_claim_status.enum.js'
import type { InboundWhatsappMessageJob } from '../queues/whatsapp_inbound.queue.js'

@inject()
export class ProcessMessageJob {
  constructor(private readonly action: ProcessMessageAction) {}

  async handle(payload: InboundWhatsappMessageJob): Promise<void> {
    let dto: Awaited<ReturnType<typeof ProcessMessageDto.from>>
    try {
      dto = await ProcessMessageDto.from(payload)
    } catch (error) {
      if (!(error instanceof errors.E_VALIDATION_ERROR)) throw error
      logger.warn(
        { operation: 'process_inbound_message', outcome: 'invalid_payload' },
        'Rejected malformed inbound message job'
      )
      return
    }
    const outcome = await this.action.execute(dto)
    if (outcome.status === InboundClaimStatus.CONTENTION) {
      throw new Error('Inbound message claim is currently held by another worker.')
    }
  }
}

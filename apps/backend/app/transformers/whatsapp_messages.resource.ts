import { BaseTransformer } from '@adonisjs/core/transformers'
import type { WhatsappMessageDto } from '../../src/modules/messaging/application/dtos/whatsapp_message.dto.js'

export default class WhatsappMessagesResource extends BaseTransformer<WhatsappMessageDto> {
  toObject() {
    return {
      id: this.resource.id,
      number: this.resource.number,
      text: this.resource.text,
      status: this.resource.status,
    }
  }
}

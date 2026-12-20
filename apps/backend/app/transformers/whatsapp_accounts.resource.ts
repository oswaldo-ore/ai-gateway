import { BaseTransformer } from '@adonisjs/core/transformers'
import type { WhatsappAccountDto } from '../../src/modules/channels/application/dtos/whatsapp_account.dto.js'

export default class WhatsappAccountsResource extends BaseTransformer<WhatsappAccountDto> {
  toObject() {
    return {
      id: this.resource.id,
      status: this.resource.status,
      phoneE164: this.resource.phoneE164,
    }
  }
}

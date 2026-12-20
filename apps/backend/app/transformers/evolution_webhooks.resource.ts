import { BaseTransformer } from '@adonisjs/core/transformers'
import type { EvolutionWebhookOutcome } from '../../src/modules/messaging/application/enums/evolution_webhook_outcome.enum.js'

export type EvolutionWebhookResponse = Readonly<{ outcome: EvolutionWebhookOutcome }>

export default class EvolutionWebhooksResource extends BaseTransformer<EvolutionWebhookResponse> {
  toObject() {
    return { outcome: this.resource.outcome }
  }
}

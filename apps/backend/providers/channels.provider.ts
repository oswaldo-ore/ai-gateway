import { WhatsappProviderContract } from '../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { EvolutionClient } from '../src/modules/channels/infrastructure/clients/evolution.client.js'
import type { ApplicationService } from '@adonisjs/core/types'

export default class ChannelsProvider {
  constructor(private readonly app: ApplicationService) {}

  register() {
    this.app.container.bind(WhatsappProviderContract, () =>
      this.app.container.make(EvolutionClient)
    )
  }
}

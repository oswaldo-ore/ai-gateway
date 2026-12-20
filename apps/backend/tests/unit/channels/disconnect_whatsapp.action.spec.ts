import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { DisconnectWhatsappAction } from '../../../src/modules/channels/application/actions/disconnect_whatsapp.action.js'
import { DisconnectWhatsappDto } from '../../../src/modules/channels/application/dtos/disconnect_whatsapp.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { WhatsappConnectionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_connection_outcome.enum.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { WhatsappProvisionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_provision_outcome.enum.js'
import { WhatsappSendOutcome } from '../../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'

test('logs out the stored instance and does not mutate status', async ({ assert }) => {
  const projectId = randomUUID()
  const accountId = randomUUID()
  const dto = await DisconnectWhatsappDto.from({ accountId })
  let instance = ''
  const repository = new (class extends WhatsappAccountRepository {
    override async find() {
      return {
        id: accountId,
        status: WhatsappAccountStatus.CONNECTED,
        phoneE164: null,
        instanceName: 'stored-instance',
      }
    }
  })()
  const provider = new (class extends WhatsappProviderContract {
    isConfigured() {
      return true
    }
    async provision() {
      return { kind: WhatsappProvisionOutcome.CREATED as const }
    }
    async requestQr() {
      return { outcome: WhatsappConnectionOutcome.ALREADY_OPEN }
    }
    async disconnect(name: string) {
      instance = name
      return { outcome: WhatsappConnectionOutcome.SUCCESS }
    }
    async reconnect() {
      return { outcome: WhatsappConnectionOutcome.ALREADY_OPEN }
    }
    async sendText() {
      return { outcome: WhatsappSendOutcome.UNAVAILABLE as const }
    }
  })()
  assert.deepEqual(
    await new DisconnectWhatsappAction(repository, provider).execute(dto, projectId),
    {
      outcome: WhatsappConnectionOutcome.SUCCESS,
    }
  )
  assert.equal(instance, 'stored-instance')
})

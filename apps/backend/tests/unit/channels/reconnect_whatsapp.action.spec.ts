import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ReconnectWhatsappAction } from '../../../src/modules/channels/application/actions/reconnect_whatsapp.action.js'
import { ReconnectWhatsappDto } from '../../../src/modules/channels/application/dtos/reconnect_whatsapp.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { WhatsappConnectionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_connection_outcome.enum.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { WhatsappProvisionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_provision_outcome.enum.js'
import { WhatsappSendOutcome } from '../../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'

test('reconnects using the stored instance name and returns a transient QR', async ({ assert }) => {
  const projectId = randomUUID()
  const accountId = randomUUID()
  const dto = await ReconnectWhatsappDto.from({ accountId })
  let instance = ''
  const repository = new (class extends WhatsappAccountRepository {
    override async find() {
      return {
        id: accountId,
        status: WhatsappAccountStatus.DISCONNECTED,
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
    async disconnect() {
      return { outcome: WhatsappConnectionOutcome.SUCCESS }
    }
    async reconnect(name: string) {
      instance = name
      return { outcome: WhatsappConnectionOutcome.QR_AVAILABLE, qr: { code: 'synthetic-qr' } }
    }
    async sendText() {
      return { outcome: WhatsappSendOutcome.UNAVAILABLE as const }
    }
  })()
  assert.deepEqual(
    await new ReconnectWhatsappAction(repository, provider).execute(dto, projectId),
    {
      outcome: WhatsappConnectionOutcome.QR_AVAILABLE,
      qr: { code: 'synthetic-qr' },
    }
  )
  assert.equal(instance, 'stored-instance')
})

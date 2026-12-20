import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { RequestWhatsappQrAction } from '../../../src/modules/channels/application/actions/request_whatsapp_qr.action.js'
import { RequestWhatsappQrDto } from '../../../src/modules/channels/application/dtos/request_whatsapp_qr.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { WhatsappConnectionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_connection_outcome.enum.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { WhatsappProvisionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_provision_outcome.enum.js'
import { WhatsappSendOutcome } from '../../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'

test('requests a transient QR with the scoped stored instance and rejects provisioning', async ({
  assert,
}) => {
  const projectId = randomUUID()
  const accountId = randomUUID()
  const dto = await RequestWhatsappQrDto.from({ accountId })
  let received = ''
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
    async requestQr(name: string) {
      received = name
      return { outcome: WhatsappConnectionOutcome.QR_AVAILABLE, qr: { code: 'synthetic-qr' } }
    }
    async disconnect() {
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
    await new RequestWhatsappQrAction(repository, provider).execute(dto, projectId),
    {
      outcome: WhatsappConnectionOutcome.QR_AVAILABLE,
      qr: { code: 'synthetic-qr' },
    }
  )
  assert.equal(received, 'stored-instance')
  const provisioningRepository = new (class extends WhatsappAccountRepository {
    override async find() {
      return {
        id: accountId,
        status: WhatsappAccountStatus.PROVISIONING,
        phoneE164: null,
        instanceName: 'stored-instance',
      }
    }
  })()
  assert.deepEqual(
    await new RequestWhatsappQrAction(provisioningRepository, provider).execute(dto, projectId),
    { outcome: WhatsappConnectionOutcome.PROVISIONING }
  )
})

import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { CreateWhatsappAccountAction } from '../../../src/modules/channels/application/actions/create_whatsapp_account.action.js'
import { CreateWhatsappAccountDto } from '../../../src/modules/channels/application/dtos/create_whatsapp_account.dto.js'
import type { WhatsappAccountDto } from '../../../src/modules/channels/application/dtos/whatsapp_account.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { ValidationError } from '@vinejs/vine'
import { WhatsappConnectionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_connection_outcome.enum.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { WhatsappProvisionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_provision_outcome.enum.js'
import { WhatsappSendOutcome } from '../../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'

test('provisions only after insertion and returns fresh state; conflicts and failures do not report success', async ({
  assert,
}) => {
  const projectId = randomUUID()
  const dto = await CreateWhatsappAccountDto.from({ projectId })
  const account: WhatsappAccountDto = {
    id: randomUUID(),
    status: WhatsappAccountStatus.PROVISIONING,
    phoneE164: null,
    instanceName: 'gw-synthetic',
  }
  let providerCalls = 0
  const repository = new (class extends WhatsappAccountRepository {
    override async create(): Promise<WhatsappAccountDto | null> {
      return account
    }
    override async setDisconnected(): Promise<void> {}
    override async find(): Promise<WhatsappAccountDto | null> {
      return { ...account, status: WhatsappAccountStatus.DISCONNECTED }
    }
  })()
  const provider = new (class extends WhatsappProviderContract {
    isConfigured() {
      return true
    }
    async provision() {
      providerCalls++
      return { kind: WhatsappProvisionOutcome.CREATED as const }
    }
    async requestQr() {
      return { outcome: WhatsappConnectionOutcome.ALREADY_OPEN }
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
  const result = await new CreateWhatsappAccountAction(repository, provider).execute(dto)
  assert.equal(result.kind, 'created')
  if (result.kind === 'created') assert.equal(result.account.status, 'DISCONNECTED')
  assert.equal(providerCalls, 1)

  const conflictRepo = new (class extends WhatsappAccountRepository {
    override async create(): Promise<WhatsappAccountDto | null> {
      return null
    }
  })()
  assert.deepEqual(await new CreateWhatsappAccountAction(conflictRepo, provider).execute(dto), {
    kind: WhatsappProvisionOutcome.CONFLICT,
  })
  assert.equal(providerCalls, 1)

  const unavailable = new (class extends WhatsappProviderContract {
    isConfigured() {
      return false
    }
    async provision() {
      return Promise.reject(new Error('must not call provider'))
    }
    async requestQr() {
      return { outcome: WhatsappConnectionOutcome.FAILED }
    }
    async disconnect() {
      return { outcome: WhatsappConnectionOutcome.FAILED }
    }
    async reconnect() {
      return { outcome: WhatsappConnectionOutcome.FAILED }
    }
    async sendText() {
      return { outcome: WhatsappSendOutcome.UNAVAILABLE as const }
    }
  })()
  assert.deepEqual(await new CreateWhatsappAccountAction(repository, unavailable).execute(dto), {
    kind: WhatsappProvisionOutcome.UNAVAILABLE,
  })
})

test('validates trusted project identity at the DTO boundary', async ({ assert }) => {
  await assert.rejects(
    () => CreateWhatsappAccountDto.from({ projectId: 'not-a-uuid' }),
    ValidationError
  )
})

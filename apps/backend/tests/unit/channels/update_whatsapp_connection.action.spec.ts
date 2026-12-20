import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { UpdateWhatsappConnectionAction } from '../../../src/modules/channels/application/actions/update_whatsapp_connection.action.js'
import { UpdateWhatsappConnectionDto } from '../../../src/modules/channels/application/dtos/update_whatsapp_connection.dto.js'
import { EvolutionConnectionState } from '../../../src/modules/channels/application/enums/evolution_connection_state.enum.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'

test('updates connection status and confirmed owner phone', async ({ assert }) => {
  const dto = await UpdateWhatsappConnectionDto.from({
    projectId: randomUUID(),
    accountId: randomUUID(),
    state: EvolutionConnectionState.OPEN,
    wuid: '15550100100@s.whatsapp.net',
  })
  let received: readonly [string, string, WhatsappAccountStatus, string | null] | null = null
  const repository = new (class extends WhatsappAccountRepository {
    override async updateConnection(
      projectId: string,
      accountId: string,
      status: WhatsappAccountStatus,
      phoneE164: string | null
    ): Promise<void> {
      received = [projectId, accountId, status, phoneE164]
    }
  })()

  await new UpdateWhatsappConnectionAction(repository).execute(dto)
  assert.deepEqual(received, [
    dto.projectId,
    dto.accountId,
    WhatsappAccountStatus.CONNECTED,
    '+15550100100',
  ])
})

test('maps non-open states without replacing the phone', async ({ assert }) => {
  const dto = await UpdateWhatsappConnectionDto.from({
    projectId: randomUUID(),
    accountId: randomUUID(),
    state: EvolutionConnectionState.REFUSED,
    wuid: '15550100100@s.whatsapp.net',
  })
  let status: WhatsappAccountStatus | null = null
  let phone: string | null = 'unset'
  const repository = new (class extends WhatsappAccountRepository {
    override async updateConnection(
      _projectId: string,
      _accountId: string,
      receivedStatus: WhatsappAccountStatus,
      receivedPhone: string | null
    ): Promise<void> {
      status = receivedStatus
      phone = receivedPhone
    }
  })()

  await new UpdateWhatsappConnectionAction(repository).execute(dto)
  assert.equal(status, WhatsappAccountStatus.DISCONNECTED)
  assert.isNull(phone)
})

test('preserves phone when open event has invalid owner JID', async ({ assert }) => {
  const dto = await UpdateWhatsappConnectionDto.from({
    projectId: randomUUID(),
    accountId: randomUUID(),
    state: EvolutionConnectionState.OPEN,
    wuid: '15550100100:2@s.whatsapp.net',
  })
  let phone: string | null = 'unset'
  const repository = new (class extends WhatsappAccountRepository {
    override async updateConnection(
      _projectId: string,
      _accountId: string,
      _status: WhatsappAccountStatus,
      receivedPhone: string | null
    ): Promise<void> {
      phone = receivedPhone
    }
  })()

  await new UpdateWhatsappConnectionAction(repository).execute(dto)
  assert.isNull(phone)
})

test('validates trusted identifiers and provider state in the DTO', async ({ assert }) => {
  await assert.rejects(() =>
    UpdateWhatsappConnectionDto.from({
      projectId: 'not-a-uuid',
      accountId: randomUUID(),
      state: 'unknown',
    })
  )
})

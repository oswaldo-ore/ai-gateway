import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { GetWhatsappAccountAction } from '../../../src/modules/channels/application/actions/get_whatsapp_account.action.js'
import { GetWhatsappAccountDto } from '../../../src/modules/channels/application/dtos/get_whatsapp_account.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { ValidationError } from '@vinejs/vine'

test('retrieves the account within the trusted project scope', async ({ assert }) => {
  const projectId = randomUUID()
  const dto = await GetWhatsappAccountDto.from({ accountId: randomUUID() })
  const repository = new (class extends WhatsappAccountRepository {
    override async find(project: string, id: string) {
      assert.equal(project, projectId)
      assert.equal(id, dto.accountId)
      return null
    }
  })()
  assert.isNull(await new GetWhatsappAccountAction(repository).execute(dto, projectId))
  await assert.rejects(() => GetWhatsappAccountDto.from({ accountId: 'bad' }), ValidationError)
})

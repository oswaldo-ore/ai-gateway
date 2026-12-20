import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { GetWhatsappStatusAction } from '../../../src/modules/channels/application/actions/get_whatsapp_status.action.js'
import { GetWhatsappStatusDto } from '../../../src/modules/channels/application/dtos/get_whatsapp_status.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'

test('reads stored project-scoped status without provider polling', async ({ assert }) => {
  const projectId = randomUUID()
  const dto = await GetWhatsappStatusDto.from({ accountId: randomUUID() })
  let receivedProject = ''
  const repository = new (class extends WhatsappAccountRepository {
    override async find(project: string, id: string) {
      receivedProject = project
      assert.equal(id, dto.accountId)
      return {
        id,
        status: WhatsappAccountStatus.DISCONNECTED,
        phoneE164: null,
        instanceName: 'private-instance',
      }
    }
  })()
  assert.deepEqual(await new GetWhatsappStatusAction(repository).execute(dto, projectId), {
    id: dto.accountId,
    status: WhatsappAccountStatus.DISCONNECTED,
    phoneE164: null,
    instanceName: 'private-instance',
  })
  assert.equal(receivedProject, projectId)
})

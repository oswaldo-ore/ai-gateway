import { test } from '@japa/runner'
import { ResolveWhatsappAccountAction } from '../../../src/modules/channels/application/actions/resolve_whatsapp_account.action.js'
import { ResolveWhatsappAccountDto } from '../../../src/modules/channels/application/dtos/resolve_whatsapp_account.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'

test('resolves only the stored binding for an instance name', async ({ assert }) => {
  const dto = await ResolveWhatsappAccountDto.from({ instanceName: 'fixture-instance' })
  const expected = { projectId: 'project-id', accountId: 'account-id' }
  const repository = new (class extends WhatsappAccountRepository {
    override async findBindingByInstance(instanceName: string) {
      assert.equal(instanceName, dto.instanceName)
      return expected
    }
  })()

  assert.deepEqual(await new ResolveWhatsappAccountAction(repository).execute(dto), expected)
})

test('returns null when an instance has no stored binding', async ({ assert }) => {
  const dto = await ResolveWhatsappAccountDto.from({ instanceName: 'unknown-instance' })
  const repository = new (class extends WhatsappAccountRepository {
    override async findBindingByInstance() {
      return null
    }
  })()
  assert.isNull(await new ResolveWhatsappAccountAction(repository).execute(dto))
})

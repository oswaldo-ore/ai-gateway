import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import evolutionConfig from '../../../config/evolution.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import {
  EvolutionClient,
  type EvolutionTransport,
} from '../../../src/modules/channels/infrastructure/clients/evolution.client.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { IssueProjectTokenDto } from '../../../src/modules/projects/application/dtos/issue_project_token.dto.js'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { ProjectTokenRepository } from '../../../src/modules/projects/infrastructure/repositories/project_token.repository.js'

test('sends to a first-time recipient, reads local SENT state and accepts a correlated receipt', async ({
  assert,
  client,
}) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Outbound ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
      model: 'synthetic',
    })
  )
  const accountName = `fixture-${suffix}`
  const accounts = new WhatsappAccountRepository()
  const account = await accounts.create(project.id, accountName)
  if (!account) throw new Error('Fixture account creation failed')
  await accounts.updateConnection(project.id, account.id, WhatsappAccountStatus.CONNECTED, null)
  const token = await new ProjectTokenRepository().issue(
    await IssueProjectTokenDto.from({ projectId: project.id, mode: 'issue' })
  )
  if (token.status !== 'issued') throw new Error('Fixture project token creation failed')

  const providerMessageId = `provider-${suffix}`
  let providerNumber = ''
  let providerText = ''
  let sendCalls = 0
  const transport: EvolutionTransport = async (url, init) => {
    if (url.pathname === `/message/sendText/${accountName}`) {
      sendCalls += 1
      const body: unknown = JSON.parse(String(init.body))
      if (typeof body === 'object' && body !== null) {
        if ('number' in body && typeof body.number === 'string') providerNumber = body.number
        if ('text' in body && typeof body.text === 'string') providerText = body.text
      }
      return Response.json({ key: { id: providerMessageId, fromMe: true } }, { status: 201 })
    }
    return new Response(null, { status: 404 })
  }
  const provider = new EvolutionClient(transport, {
    apiUrl: 'https://evolution.invalid',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  })
  const container = app.container
  const previousWebhookSecret = evolutionConfig.webhookSecret
  evolutionConfig.webhookSecret = 'synthetic-webhook-secret'
  container.swap(WhatsappProviderContract, () => provider)

  try {
    const sent = await client
      .post('/api/v1/whatsapp/account/messages')
      .bearerToken(token.secret)
      .json({ number: '15551234567', text: ' synthetic outbound text\n' })
    sent.assertStatus(201)
    assert.equal(sendCalls, 1)
    assert.equal(providerNumber, '15551234567')
    assert.equal(providerText, ' synthetic outbound text\n')
    assert.equal(sent.body().data.number, '+15551234567')
    assert.equal(sent.body().data.text, ' synthetic outbound text\n')
    assert.equal(sent.body().data.status, 'SENT')
    assert.notInclude(JSON.stringify(sent.body()), providerMessageId)

    const messageId = sent.body().data.id as string
    const stored = await db.from('messages').where('id', messageId).first()
    assert.equal(stored?.conversation_id, null)
    assert.equal(stored?.provider_message_id, providerMessageId)
    assert.equal(stored?.status, 'SENT')
    // Model a correlated but unresolved delivery so the receipt must update the row.
    await db.from('messages').where('id', messageId).update({ status: 'UNCERTAIN' })

    const receipt = await client
      .post('/api/v1/webhooks/evolution')
      .header('x-gateway-webhook-secret', 'synthetic-webhook-secret')
      .json({
        event: 'messages.update',
        instance: accountName,
        data: {
          keyId: providerMessageId,
          remoteJid: '15551234567@s.whatsapp.net',
          fromMe: true,
          status: 'DELIVERY_ACK',
        },
      })
    receipt.assertStatus(202)
    assert.equal(receipt.body().data.outcome, 'accepted')

    const fetched = await client
      .get(`/api/v1/whatsapp/accounts/${account.id}/messages/${messageId}`)
      .bearerToken(token.secret)
    fetched.assertStatus(200)
    assert.equal(fetched.body().data.status, 'SENT')
    assert.equal(fetched.body().data.number, '+15551234567')
    assert.notInclude(JSON.stringify(fetched.body()), providerMessageId)
    const fetchedWithoutId = await client
      .get(`/api/v1/whatsapp/account/messages/${messageId}`)
      .bearerToken(token.secret)
    fetchedWithoutId.assertStatus(200)
    assert.deepEqual(fetchedWithoutId.body(), fetched.body())
  } finally {
    container.restore(WhatsappProviderContract)
    evolutionConfig.webhookSecret = previousWebhookSecret
  }
})

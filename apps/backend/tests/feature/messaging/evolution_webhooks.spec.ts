import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import evolutionConfig from '../../../config/evolution.js'
import db from '@adonisjs/lucid/services/db'
import app from '@adonisjs/core/services/app'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'

test('accepts an Evolution connection update and enqueues an inbound message once', async ({
  assert,
  client,
}) => {
  const previousSecret = evolutionConfig.webhookSecret
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Webhook ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
    })
  )
  const instanceName = `fixture-${suffix}`
  const account = await new WhatsappAccountRepository().create(project.id, instanceName)
  if (!account) throw new Error('Fixture account creation failed')

  evolutionConfig.webhookSecret = 'synthetic-webhook-secret'
  try {
    const connected = await client
      .post('/api/v1/webhooks/evolution')
      .header('x-gateway-webhook-secret', 'synthetic-webhook-secret')
      .json({
        event: 'connection.update',
        instance: instanceName,
        data: { state: 'open', wuid: '15550100100@s.whatsapp.net' },
      })
    connected.assertStatus(202)
    const persistedAccount = await new WhatsappAccountRepository().find(project.id, account.id)
    assert.equal(persistedAccount?.status, 'CONNECTED')
    assert.equal(persistedAccount?.phoneE164, '+15550100100')

    const inbound = {
      event: 'messages.upsert',
      instance: instanceName,
      data: {
        key: {
          id: `provider-${suffix}`,
          fromMe: false,
          remoteJid: '15550100101@s.whatsapp.net',
        },
        contextInfo: { stanzaId: `quoted-${suffix}` },
        message: { conversation: 'synthetic inbound text' },
      },
    }
    const first = await client
      .post('/api/v1/webhooks/evolution')
      .header('x-gateway-webhook-secret', 'synthetic-webhook-secret')
      .json(inbound)
    first.assertStatus(202)
    const duplicate = await client
      .post('/api/v1/webhooks/evolution')
      .header('x-gateway-webhook-secret', 'synthetic-webhook-secret')
      .json(inbound)
    duplicate.assertStatus(202)

    const messages = await db
      .from('messages')
      .where('project_id', project.id)
      .where('provider_message_id', `provider-${suffix}`)
      .count('* as total')
      .first()
    assert.equal(Number(messages?.total), 1)
    const jobs = await db
      .from('pgboss.job')
      .where('name', 'whatsapp-inbound')
      .whereRaw(
        "data->>'messageId' = (select id::text from messages where provider_message_id = ?)",
        [`provider-${suffix}`]
      )
      .count('* as total')
      .first()
    assert.equal(Number(jobs?.total), 1)
    const queued = await db
      .from('pgboss.job')
      .where('name', 'whatsapp-inbound')
      .whereRaw(
        "data->>'messageId' = (select id::text from messages where provider_message_id = ?)",
        [`provider-${suffix}`]
      )
      .select('data')
      .first()
    assert.equal(queued?.data.replyToProviderMessageId, `quoted-${suffix}`)
    const invalidQuote = await client
      .post('/api/v1/webhooks/evolution')
      .header('x-gateway-webhook-secret', 'synthetic-webhook-secret')
      .json({
        event: 'messages.upsert',
        instance: instanceName,
        data: {
          key: {
            id: `provider-invalid-quote-${suffix}`,
            fromMe: false,
            remoteJid: '15550100101@s.whatsapp.net',
          },
          message: { conversation: 'still accepted' },
          contextInfo: {
            stanzaId: null,
            quotedMessage: { conversation: 'must not be retained' },
            participant: '15550999999@s.whatsapp.net',
          },
        },
      })
    invalidQuote.assertStatus(202)
    const invalidQuoteJob = await db
      .from('pgboss.job')
      .where('name', 'whatsapp-inbound')
      .whereRaw(
        "data->>'messageId' = (select id::text from messages where provider_message_id = ?)",
        [`provider-invalid-quote-${suffix}`]
      )
      .select('data')
      .first()
    assert.isDefined(invalidQuoteJob)
    assert.isUndefined(invalidQuoteJob.data.replyToProviderMessageId)
    assert.isUndefined(invalidQuoteJob.data.quotedMessage)
    assert.isUndefined(invalidQuoteJob.data.participant)
  } finally {
    evolutionConfig.webhookSecret = previousSecret
  }
})

test('returns 503 when webhook authentication is not configured', async ({ client }) => {
  const previousSecret = evolutionConfig.webhookSecret
  evolutionConfig.webhookSecret = undefined
  try {
    const response = await client.post('/api/v1/webhooks/evolution').json({})
    response.assertStatus(503)
  } finally {
    evolutionConfig.webhookSecret = previousSecret
  }
})

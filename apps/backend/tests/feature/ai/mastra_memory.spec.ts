import env from '#start/env'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import { MastraAgentAdapter } from '../../../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'
import { AgentConversationScopeRepository } from '../../../src/modules/ai/infrastructure/repositories/agent_conversation_scope.repository.js'

test('Gemini uses scoped PostgreSQL history across runtime restarts', async ({ assert }) => {
  const schemaName = `mastra_test_${randomUUID().replaceAll('-', '')}`
  const key = 'synthetic-gemini-key'
  const requests: string[] = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init)
    assert.equal(new URL(request.url).hostname, 'generativelanguage.googleapis.com')
    assert.include(request.url, '/models/gemini-2.5-flash:generateContent')
    assert.equal(request.headers.get('x-goog-api-key'), key)
    const body = await request.text()
    assert.notInclude(body, key)
    requests.push(body)
    return Response.json({
      candidates: [
        { content: { role: 'model', parts: [{ text: 'fixture reply' }] }, finishReason: 'STOP' },
      ],
      usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
    })
  }
  const database = {
    id: 'test-memory',
    host: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
    schemaName,
  }
  const turn = {
    scope: {
      projectId: randomUUID(),
      channelIdentityId: randomUUID(),
      conversationId: randomUUID(),
      threadKey: randomUUID(),
    },
    config: { agentName: 'Fixture agent', systemPrompt: 'Fixture instructions', revision: 1 },
    catalog: null,
    text: 'history-marker',
  }
  const accountId = randomUUID()
  await db
    .table('projects')
    .insert({ id: turn.scope.projectId, name: 'AI fixture', is_active: true })
  await db.table('project_configs').insert({
    project_id: turn.scope.projectId,
    agent_name: 'Fixture agent',
    system_prompt: 'Fixture instructions',
    revision: 1,
  })
  await db.table('whatsapp_accounts').insert({
    id: accountId,
    project_id: turn.scope.projectId,
    instance_name: `ai-fixture-${accountId}`,
    status: 'CONNECTED',
  })
  await db.table('channel_identities').insert({
    id: turn.scope.channelIdentityId,
    project_id: turn.scope.projectId,
    account_id: accountId,
    external_sender_id: randomUUID(),
  })
  await db.table('conversations').insert({
    id: turn.scope.conversationId,
    project_id: turn.scope.projectId,
    identity_id: turn.scope.channelIdentityId,
    thread_key: turn.scope.threadKey,
  })
  let adapter = new MastraAgentAdapter(database, key)
  try {
    assert.deepEqual(await adapter.reply(turn), { status: 'text', text: 'fixture reply' })
    await adapter.close()
    adapter = new MastraAgentAdapter(database, key)
    await adapter.reply({ ...turn, text: 'second turn' })
    assert.include(requests[1], 'history-marker')
    assert.include(requests[1], 'fixture reply')

    const requestCount = requests.length
    for (const scope of [
      { projectId: randomUUID() },
      { channelIdentityId: randomUUID() },
      { threadKey: randomUUID() },
    ]) {
      assert.isFalse(
        await new AgentConversationScopeRepository().verify({ ...turn.scope, ...scope })
      )
    }
    assert.equal(requests.length, requestCount)
  } finally {
    globalThis.fetch = originalFetch
    await adapter.close()
    await db.rawQuery('DROP SCHEMA IF EXISTS ?? CASCADE', [schemaName])
    await db.from('conversations').where('id', turn.scope.conversationId).delete()
    await db.from('channel_identities').where('id', turn.scope.channelIdentityId).delete()
    await db.from('whatsapp_accounts').where('id', accountId).delete()
    await db.from('project_configs').where('project_id', turn.scope.projectId).delete()
    await db.from('projects').where('id', turn.scope.projectId).delete()
  }
})

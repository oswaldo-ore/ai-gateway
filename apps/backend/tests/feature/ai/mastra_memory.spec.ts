import env from '#start/env'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import { MastraAgentAdapter } from '../../../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'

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
    projectId: randomUUID(),
    channelIdentityId: randomUUID(),
    threadKey: randomUUID(),
    agentName: 'Fixture agent',
    systemPrompt: 'Fixture instructions',
    text: 'history-marker',
  }
  let adapter = new MastraAgentAdapter(database, key)
  try {
    assert.equal(await adapter.reply(turn), 'fixture reply')
    await adapter.close()
    adapter = new MastraAgentAdapter(database, key)
    await adapter.reply({ ...turn, text: 'second turn' })
    assert.include(requests[1], 'history-marker')
    assert.include(requests[1], 'fixture reply')

    for (const scope of [
      { projectId: randomUUID() },
      { channelIdentityId: randomUUID() },
      { threadKey: randomUUID() },
    ]) {
      await adapter.reply({ ...turn, ...scope, text: 'isolated turn' })
      assert.notInclude(requests.at(-1), 'history-marker')
    }
  } finally {
    globalThis.fetch = originalFetch
    await adapter.close()
    await db.rawQuery('DROP SCHEMA IF EXISTS ?? CASCADE', [schemaName])
  }
})

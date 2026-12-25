import env from '#start/env'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import type { AgentConversationScopeDto } from '../../../src/modules/ai/application/dtos/agent_conversation_scope.dto.js'
import { MastraAgentAdapter } from '../../../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'
import { AgentConversationScopeRepository } from '../../../src/modules/ai/infrastructure/repositories/agent_conversation_scope.repository.js'

test('Gemini uses scoped PostgreSQL history across runtime restarts', async ({ assert }) => {
  const schemaName = `mastra_test_${randomUUID().replaceAll('-', '')}`
  const key = 'synthetic-gemini-key'
  const requests: string[] = []
  let providerUnavailable = false
  const unavailableRequestTimes: number[] = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init)
    assert.equal(new URL(request.url).hostname, 'generativelanguage.googleapis.com')
    assert.include(request.url, '/models/gemini-3.5-flash:generateContent')
    assert.equal(request.headers.get('x-goog-api-key'), key)
    const body = await request.text()
    assert.notInclude(body, key)
    requests.push(body)
    if (providerUnavailable) {
      unavailableRequestTimes.push(performance.now())
      return Response.json(
        { error: { code: 503, status: 'UNAVAILABLE', message: 'Synthetic provider unavailable' } },
        { status: 503 }
      )
    }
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
  const otherIdentity = {
    ...turn.scope,
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    threadKey: randomUUID(),
  }
  const otherProject = {
    projectId: randomUUID(),
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    // The same logical key is valid in a different project.
    threadKey: turn.scope.threadKey,
  }
  const nextConversation = {
    ...turn.scope,
    conversationId: randomUUID(),
    threadKey: randomUUID(),
  }
  const projectIds = [turn.scope.projectId, otherProject.projectId]
  const conversationRow = (scope: AgentConversationScopeDto) => ({
    id: scope.conversationId,
    project_id: scope.projectId,
    identity_id: scope.channelIdentityId,
    thread_key: scope.threadKey,
  })
  const scopes = new AgentConversationScopeRepository()
  const generation = {
    model: { id: 'google/gemini-3.5-flash', apiKey: key },
    available: true,
    provider: 'gemini',
    configuredModel: 'gemini-3.5-flash',
  } satisfies ConstructorParameters<typeof MastraAgentAdapter>[1]
  let adapter = new MastraAgentAdapter(database, generation)
  try {
    await db.transaction(async (trx) => {
      const accounts = projectIds.map((projectId) => ({
        id: randomUUID(),
        project_id: projectId,
        instance_name: `ai-fixture-${projectId}`,
        status: 'CONNECTED',
      }))
      await trx
        .table('projects')
        .insert(projectIds.map((id) => ({ id, name: `AI fixture ${id}`, is_active: true })))
      await trx.table('project_configs').insert(
        projectIds.map((projectId) => ({
          project_id: projectId,
          agent_name: turn.config.agentName,
          system_prompt: turn.config.systemPrompt,
          revision: turn.config.revision,
        }))
      )
      await trx.table('whatsapp_accounts').insert(accounts)
      for (const scope of [turn.scope, otherIdentity, otherProject]) {
        const account = accounts.find(({ project_id }) => project_id === scope.projectId)
        if (!account) throw new Error('Missing fixture account')
        await trx.table('channel_identities').insert({
          id: scope.channelIdentityId,
          project_id: scope.projectId,
          account_id: account.id,
          external_sender_id: randomUUID(),
        })
        await trx.table('conversations').insert(conversationRow(scope))
      }
    })
    assert.isTrue(await scopes.verify(turn.scope))
    assert.deepEqual(await adapter.reply(turn), { status: 'text', text: 'fixture reply' })
    const otherTurns = [
      { scope: otherIdentity, marker: 'other-identity-marker' },
      { scope: otherProject, marker: 'other-project-marker' },
      { scope: nextConversation, marker: 'next-conversation-marker' },
    ]
    const markers = [turn.text, ...otherTurns.map(({ marker }) => marker)]
    for (const { scope, marker } of otherTurns.slice(0, 2)) {
      assert.isTrue(await scopes.verify(scope))
      assert.deepEqual(await adapter.reply({ ...turn, scope, text: marker }), {
        status: 'text',
        text: 'fixture reply',
      })
      const request = requests.at(-1)
      assert.include(request, marker)
      for (const foreign of markers.filter((candidate) => candidate !== marker)) {
        assert.notInclude(request, foreign)
      }
    }

    await adapter.close()
    adapter = new MastraAgentAdapter(database, generation)
    await adapter.reply({ ...turn, text: 'second turn' })
    assert.include(requests.at(-1), turn.text)
    assert.include(requests.at(-1), 'fixture reply')
    for (const foreign of markers.slice(1)) assert.notInclude(requests.at(-1), foreign)

    // PostgreSQL permits only one open conversation per identity. Replace the
    // synthetic row to test a second persisted conversation without changing that invariant.
    await assert.rejects(
      () => db.table('conversations').insert(conversationRow(nextConversation)),
      /conversations_one_open_identity_uq/
    )
    await db.transaction(async (trx) => {
      await trx.from('conversations').where('id', turn.scope.conversationId).delete()
      await trx.table('conversations').insert(conversationRow(nextConversation))
    })
    assert.isFalse(await scopes.verify(turn.scope))
    for (const { scope, marker } of otherTurns) {
      assert.isTrue(await scopes.verify(scope))
      const text = `after restart ${scope.conversationId}`
      assert.deepEqual(await adapter.reply({ ...turn, scope, text }), {
        status: 'text',
        text: 'fixture reply',
      })
      const request = requests.at(-1)
      assert.include(request, text)
      if (scope !== nextConversation) assert.include(request, marker)
      for (const foreign of markers.filter((candidate) => candidate !== marker)) {
        assert.notInclude(request, foreign)
      }
    }

    const requestCount = requests.length
    for (const scope of [
      { projectId: randomUUID() },
      { channelIdentityId: randomUUID() },
      { threadKey: randomUUID() },
    ]) {
      assert.isFalse(await scopes.verify({ ...nextConversation, ...scope }))
    }
    assert.equal(requests.length, requestCount)
    providerUnavailable = true
    assert.deepEqual(await adapter.reply({ ...turn, scope: nextConversation }), {
      status: 'generationUnavailable',
    })
    assert.lengthOf(requests, requestCount + 3)
    assert.isAtLeast(unavailableRequestTimes[1] - unavailableRequestTimes[0], 2_950)
    assert.isAtLeast(unavailableRequestTimes[2] - unavailableRequestTimes[1], 4_950)
  } finally {
    globalThis.fetch = originalFetch
    await adapter.close()
    await db.rawQuery('DROP SCHEMA IF EXISTS ?? CASCADE', [schemaName])
    await db.from('conversations').whereIn('project_id', projectIds).delete()
    await db.from('channel_identities').whereIn('project_id', projectIds).delete()
    await db.from('whatsapp_accounts').whereIn('project_id', projectIds).delete()
    await db.from('project_configs').whereIn('project_id', projectIds).delete()
    await db.from('projects').whereIn('id', projectIds).delete()
  }
})

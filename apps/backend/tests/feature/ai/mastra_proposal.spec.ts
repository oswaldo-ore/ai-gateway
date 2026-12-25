import env from '#start/env'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import type { AgentTurnDto } from '../../../src/modules/ai/application/dtos/agent_turn.dto.js'
import { MastraAgentAdapter } from '../../../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'
import { AgentConversationScopeRepository } from '../../../src/modules/ai/infrastructure/repositories/agent_conversation_scope.repository.js'

test('returns a schema-validated native suspended proposal and preserves it after restart', async ({
  assert,
}) => {
  const schemaName = `mastra_proposal_${randomUUID().replaceAll('-', '')}`
  const key = 'synthetic-gemini-key'
  const model = 'gemini-3-flash-preview'
  const originalFetch = globalThis.fetch
  let modelRequests = 0
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init)
    assert.equal(new URL(request.url).hostname, 'generativelanguage.googleapis.com')
    assert.include(request.url, `/models/${model}:generateContent`)
    assert.equal(request.headers.get('x-goog-api-key'), key)
    modelRequests += 1
    const body = await request.text()
    assert.notInclude(body, key)
    return Response.json({
      candidates: [
        {
          content: {
            role: 'model',
            parts: [
              {
                functionCall: {
                  name: 'lookup_fixture',
                  args: { query: 'exact argument' },
                },
              },
            ],
          },
          finishReason: 'STOP',
        },
      ],
      usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
    })
  }

  const database = {
    id: 'test-proposal',
    host: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
    schemaName,
  }
  const scope = {
    projectId: randomUUID(),
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    threadKey: randomUUID(),
  }
  const accountId = randomUUID()
  const turn: AgentTurnDto = {
    scope,
    config: { agentName: 'Fixture agent', systemPrompt: 'Fixture instructions', revision: 4 },
    text: 'look this up',
    catalog: {
      endpointFingerprint: 'a'.repeat(64),
      tools: [
        {
          name: 'lookup_fixture',
          description: 'Return synthetic fixture data.',
          inputSchema: {
            type: 'object',
            properties: { query: { type: 'string', minLength: 1 } },
            required: ['query'],
            additionalProperties: false,
          },
        },
      ],
    },
  }
  await db
    .table('projects')
    .insert({ id: scope.projectId, name: 'Proposal fixture', is_active: true })
  await db.table('project_configs').insert({
    project_id: scope.projectId,
    agent_name: 'Fixture agent',
    system_prompt: 'Fixture instructions',
    revision: 4,
  })
  await db.table('whatsapp_accounts').insert({
    id: accountId,
    project_id: scope.projectId,
    instance_name: `proposal-${accountId}`,
    status: 'CONNECTED',
  })
  await db.table('channel_identities').insert({
    id: scope.channelIdentityId,
    project_id: scope.projectId,
    account_id: accountId,
    external_sender_id: randomUUID(),
  })
  await db.table('conversations').insert({
    id: scope.conversationId,
    project_id: scope.projectId,
    identity_id: scope.channelIdentityId,
    thread_key: scope.threadKey,
  })

  const generation = {
    model: { id: `google/${model}`, apiKey: key },
    available: true,
    provider: 'gemini',
    configuredModel: model,
  } satisfies ConstructorParameters<typeof MastraAgentAdapter>[1]
  let adapter = new MastraAgentAdapter(database, generation)
  try {
    assert.isTrue(await new AgentConversationScopeRepository().verify(scope))
    const proposal = await adapter.reply(turn)
    if (proposal.status !== 'proposal') {
      throw new Error(`Expected suspended proposal, received ${proposal.status}`)
    }
    assert.isNotEmpty(proposal.runId)
    assert.isNotEmpty(proposal.toolCallId)
    assert.equal(proposal.toolName, 'lookup_fixture')
    assert.deepEqual(proposal.args, { query: 'exact argument' })
    assert.deepEqual(proposal.inputSchema, turn.catalog?.tools[0]?.inputSchema)
    assert.equal(proposal.endpointFingerprint, turn.catalog?.endpointFingerprint)
    assert.equal(modelRequests, 1)

    await adapter.close()
    adapter = new MastraAgentAdapter(database, generation)
    const afterRestart = await adapter.reply(turn)
    assert.deepEqual(afterRestart, { status: 'pending' })
    const pending = await adapter.pending(scope)
    assert.exists(pending)
    if (!pending) throw new Error('Expected recovered native proposal')
    assert.deepEqual(pending, {
      runId: proposal.runId,
      toolCallId: proposal.toolCallId,
      toolName: proposal.toolName,
      args: proposal.args,
    })
    assert.isFalse(await adapter.decline({ ...scope, threadKey: randomUUID() }, pending))
    assert.deepEqual(await adapter.pending(scope), pending)
    assert.isTrue(await adapter.decline(scope, pending))
    assert.isNull(await adapter.pending(scope))
    assert.equal(modelRequests, 1)
  } finally {
    globalThis.fetch = originalFetch
    await adapter.close()
    await db.rawQuery('DROP SCHEMA IF EXISTS ?? CASCADE', [schemaName])
    await db.from('conversations').where('id', scope.conversationId).delete()
    await db.from('channel_identities').where('id', scope.channelIdentityId).delete()
    await db.from('whatsapp_accounts').where('id', accountId).delete()
    await db.from('project_configs').where('project_id', scope.projectId).delete()
    await db.from('projects').where('id', scope.projectId).delete()
  }
})

import env from '#start/env'
import db from '@adonisjs/lucid/services/db'
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters } from 'node:util'
import { test } from '@japa/runner'

const loadApplication = `
  import '@poppinss/ts-exec'
  import 'reflect-metadata'
  import { Ignitor } from '@adonisjs/core/ignitor'
  const root = new URL('./', import.meta.url)
  const app = new Ignitor(root, {
    importer: (file) => import(file.startsWith('.') ? new URL(file, root).href : file),
  }).createApp('console')
  app.booting(() => import('#start/env'))
`

const configurationProbe = `
  ${loadApplication}
  globalThis.fetch = async () => { throw new Error('Unexpected outbound request during startup') }
  const { default: aiConfig } = await import('./config/ai.js')
  try {
    await app.init()
    await app.boot()
    process.stdout.write(JSON.stringify({
      provider: aiConfig.provider,
      model: aiConfig[aiConfig.provider].model,
    }))
  } finally {
    await app.terminate()
  }
`

function bootEnvironment(
  overrides: Record<string, string>,
  probe = configurationProbe,
  timeout = 5_000
) {
  return spawnSync(process.execPath, ['--input-type=module', '--eval', probe], {
    cwd: fileURLToPath(new URL('../../../', import.meta.url)),
    env: {
      NODE_ENV: 'test',
      HOST: '127.0.0.1',
      PORT: '3333',
      LOG_LEVEL: 'error',
      APP_KEY: 'synthetic-provider-selection',
      APP_URL: 'http://127.0.0.1:3333',
      SESSION_DRIVER: 'memory',
      DB_HOST: '127.0.0.1',
      DB_PORT: '9',
      DB_USER: 'unused',
      DB_PASSWORD: 'unused',
      DB_DATABASE: 'ai_gateway_test',
      AI_PRIMARY_PROVIDER: '',
      GOOGLE_API_KEY: '',
      GEMINI_MODEL: '',
      OPENROUTER_API_KEY: '',
      OPENROUTER_MODEL: '',
      OPENROUTER_BASE_URL: '',
      ...overrides,
    },
    encoding: 'utf8',
    timeout,
    windowsHide: true,
  })
}

test('selects the AI provider and rejects invalid routing settings at startup', ({ assert }) => {
  const gemini = bootEnvironment({ OPENROUTER_MODEL: 'irrelevant-inactive-model' })
  assert.equal(gemini.status, 0, gemini.stderr)
  assert.deepEqual(JSON.parse(gemini.stdout), { provider: 'gemini', model: 'gemini-3.5-flash' })

  const openRouter = bootEnvironment({
    AI_PRIMARY_PROVIDER: 'openrouter',
    OPENROUTER_MODEL: 'synthetic-owner/synthetic-model:free',
    OPENROUTER_API_KEY: 'synthetic-key',
  })
  assert.equal(openRouter.status, 0, openRouter.stderr)
  assert.deepEqual(JSON.parse(openRouter.stdout), {
    provider: 'openrouter',
    model: 'synthetic-owner/synthetic-model:free',
  })

  const invalidSettings: { settings: Record<string, string>; error: string }[] = [
    { settings: { AI_PRIMARY_PROVIDER: 'invalid-provider' }, error: 'AI_PRIMARY_PROVIDER' },
    {
      settings: {
        AI_PRIMARY_PROVIDER: 'openrouter',
        OPENROUTER_API_KEY: 'synthetic-key',
        OPENROUTER_MODEL: 'openrouter/fusion',
      },
      error: 'OPENROUTER_MODEL',
    },
    {
      settings: {
        AI_PRIMARY_PROVIDER: 'openrouter',
        OPENROUTER_API_KEY: 'synthetic-key',
        OPENROUTER_MODEL: 'test/model:free',
        OPENROUTER_BASE_URL: 'https://different.example/api/v1',
      },
      error: 'OPENROUTER_BASE_URL',
    },
  ]
  for (const { settings, error } of invalidSettings) {
    const invalid = bootEnvironment(settings)
    assert.equal(invalid.status, 1, invalid.stderr)
    assert.include(invalid.stderr, error)
    assert.notInclude(invalid.stderr, 'synthetic-key')
  }
})

test('incomplete OpenRouter settings allow startup and disable generation without any request', ({
  assert,
}) => {
  const probe = `
    import assert from 'node:assert/strict'
    ${loadApplication}
    let calls = 0
    globalThis.fetch = async () => {
      calls++
      throw new Error('Unexpected outbound request')
    }
    try {
      await app.init()
      await app.boot()
      const { AgentReplyContract } = await import('./src/modules/ai/application/contracts/agent_reply.contract.js')
      const agent = await app.container.make(AgentReplyContract)
      const reply = await agent.reply({
        scope: {
          projectId: 'fixture-project',
          channelIdentityId: 'fixture-identity',
          conversationId: 'fixture-conversation',
          threadKey: 'fixture-thread',
        },
        config: { agentName: 'Fixture', systemPrompt: 'Synthetic', revision: 1 },
        text: 'Synthetic turn',
        catalog: null,
      })
      assert.deepEqual(reply, { status: 'generationUnavailable' })
      assert.equal(calls, 0)
    } finally {
      await app.terminate()
    }
  `

  for (const settings of [
    { OPENROUTER_API_KEY: '', OPENROUTER_MODEL: 'test/model:free' },
    { OPENROUTER_API_KEY: 'synthetic-key', OPENROUTER_MODEL: '' },
  ]) {
    const turn = bootEnvironment({ AI_PRIMARY_PROVIDER: 'openrouter', ...settings }, probe)
    assert.equal(turn.status, 0, turn.stderr || turn.error?.message)
  }
})

test('the Adonis AI binding routes an OpenRouter turn and logs only safe model metadata', async ({
  assert,
}) => {
  const scope = {
    projectId: randomUUID(),
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    threadKey: randomUUID(),
  }
  const resourceId = JSON.stringify([scope.projectId, scope.channelIdentityId])
  const threadId = JSON.stringify([scope.projectId, scope.channelIdentityId, scope.threadKey])
  const probe = `
    import assert from 'node:assert/strict'
    ${loadApplication}
    let calls = 0
    globalThis.fetch = async (input, init) => {
      const request = new Request(input, init)
      assert.equal(request.url, 'https://openrouter.ai/api/v1/chat/completions')
      assert.equal(request.headers.get('authorization'), 'Bearer synthetic-or-key')
      assert.equal(request.headers.has('x-goog-api-key'), false)
      const body = await request.json()
      assert.equal(body.model, 'test-provider/configured:free')
      assert.equal(JSON.stringify(body).includes('synthetic-turn-marker'), true)
      calls++
      return Response.json({
        id: 'fixture-completion',
        object: 'chat.completion',
        created: 1,
        model: 'test-provider/effective:free',
        choices: [
          { index: 0, message: { role: 'assistant', content: 'synthetic-reply-marker' }, finish_reason: 'stop' },
        ],
        usage: { prompt_tokens: 2, completion_tokens: 1, total_tokens: 3 },
      })
    }
    try {
      await app.init()
      await app.boot()
      const { AgentReplyContract } = await import('./src/modules/ai/application/contracts/agent_reply.contract.js')
      const agent = await app.container.make(AgentReplyContract)
      const reply = await agent.reply({
        scope: JSON.parse(process.env.SYNTHETIC_AI_SCOPE),
        config: { agentName: 'Fixture', systemPrompt: 'synthetic-prompt-marker', revision: 1 },
        text: 'synthetic-turn-marker',
        catalog: null,
      })
      assert.deepEqual(reply, { status: 'text', text: 'synthetic-reply-marker' })
      assert.equal(calls, 1)
    } finally {
      await app.terminate()
    }
  `

  try {
    const turn = bootEnvironment(
      {
        LOG_LEVEL: 'info',
        DB_HOST: env.get('DB_HOST'),
        DB_PORT: String(env.get('DB_PORT')),
        DB_USER: env.get('DB_USER'),
        DB_PASSWORD: env.get('DB_PASSWORD'),
        DB_DATABASE: env.get('DB_DATABASE'),
        AI_PRIMARY_PROVIDER: 'openrouter',
        OPENROUTER_API_KEY: 'synthetic-or-key',
        OPENROUTER_MODEL: 'test-provider/configured:free',
        SYNTHETIC_AI_SCOPE: JSON.stringify(scope),
      },
      probe,
      12_000
    )
    assert.equal(turn.status, 0, turn.stderr || turn.error?.message)
    const output = stripVTControlCharacters(`${turn.stdout}\n${turn.stderr}`)
    for (const marker of [
      'synthetic-or-key',
      'synthetic-turn-marker',
      'synthetic-prompt-marker',
      'synthetic-reply-marker',
    ]) {
      assert.notInclude(output, marker)
    }
    for (const field of [
      'operation: "mastra_agent_reply"',
      'provider: "openrouter"',
      'configuredModel: "test-provider/configured:free"',
      'effectiveModel: "test-provider/effective:free"',
      'status: "text"',
    ]) {
      assert.include(output, field)
    }
  } finally {
    const storage = await db.rawQuery(
      "select to_regclass('mastra.mastra_messages') is not null as initialized"
    )
    if (storage.rows[0]?.initialized) {
      await db.from('mastra.mastra_messages').where('thread_id', threadId).delete()
      await db.from('mastra.mastra_threads').where('id', threadId).delete()
      await db.from('mastra.mastra_resources').where('id', resourceId).delete()
    }
  }
}).timeout(20_000)

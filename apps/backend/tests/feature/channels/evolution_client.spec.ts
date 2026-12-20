import { test } from '@japa/runner'
import { appUrl } from '#config/app'
import {
  EvolutionClient,
  type EvolutionTransport,
} from '../../../src/modules/channels/infrastructure/clients/evolution.client.js'

test('configures the verified Evolution webhook request through the injected transport', async ({
  assert,
}) => {
  let requestUrl: URL | undefined
  let requestInit: RequestInit | undefined
  const transport: EvolutionTransport = async (url, init) => {
    requestUrl = url
    requestInit = init
    return new Response(null, { status: 201 })
  }
  const client = new EvolutionClient(transport, {
    apiUrl: 'https://evolution.invalid/base/?discard=1#fragment',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  })

  const result = await client.configureWebhook('synthetic-instance')

  assert.deepEqual(result, { ok: true, value: undefined })
  assert.equal(requestUrl?.href, 'https://evolution.invalid/base/webhook/set/synthetic-instance')
  assert.equal(requestInit?.method, 'POST')
  assert.equal(requestInit?.redirect, 'error')
  const headers = new Headers(requestInit?.headers)
  assert.equal(headers.get('apikey'), 'synthetic-api-key')
  assert.equal(headers.get('content-type'), 'application/json')
  const callbackUrl = new URL(appUrl)
  callbackUrl.pathname = `${callbackUrl.pathname.replace(/\/+$/, '')}/api/v1/webhooks/evolution`
  callbackUrl.search = ''
  callbackUrl.hash = ''
  assert.deepEqual(JSON.parse(String(requestInit?.body)), {
    webhook: {
      enabled: true,
      url: callbackUrl.href,
      headers: { 'x-gateway-webhook-secret': 'synthetic-webhook-secret' },
      byEvents: false,
      base64: false,
      events: ['MESSAGES_UPSERT', 'MESSAGES_UPDATE', 'CONNECTION_UPDATE'],
    },
  })
})

test('rejects invalid provider URLs before invoking transport', async ({ assert }) => {
  const invalidUrls = ['not a url', '/relative/path', 'ftp://evolution.invalid', 'http://']

  for (const apiUrl of invalidUrls) {
    let called = false
    const transport: EvolutionTransport = async () => {
      called = true
      return new Response(null, { status: 201 })
    }
    const client = new EvolutionClient(transport, {
      apiUrl,
      apiKey: 'synthetic-api-key',
      webhookSecret: 'synthetic-webhook-secret',
    })

    assert.deepEqual(await client.configureWebhook('synthetic-instance'), {
      ok: false,
      code: 'invalid_configuration',
    })
    assert.isFalse(called)
  }
})

test('returns unavailable without attempting transport when a required setting is missing', async ({
  assert,
}) => {
  const baseConfig = {
    apiUrl: 'https://evolution.invalid',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  }
  const missingSettings: Array<keyof typeof baseConfig> = ['apiUrl', 'apiKey', 'webhookSecret']

  for (const missingSetting of missingSettings) {
    let called = false
    const transport: EvolutionTransport = async () => {
      called = true
      return new Response(null, { status: 201 })
    }
    const client = new EvolutionClient(transport, {
      ...baseConfig,
      [missingSetting]: undefined,
    })

    assert.deepEqual(await client.configureWebhook('synthetic-instance'), {
      ok: false,
      code: 'unavailable',
    })
    assert.isFalse(called)
  }
})

test('returns a controlled provider failure without exposing response content', async ({
  assert,
}) => {
  const transport: EvolutionTransport = async () =>
    new Response('synthetic provider credential', { status: 403 })
  const client = new EvolutionClient(transport, {
    apiUrl: 'http://evolution.invalid',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  })

  assert.deepEqual(await client.configureWebhook('synthetic-instance'), {
    ok: false,
    code: 'provider_rejected',
  })
})

test('maps a transport failure to a controlled result without retrying', async ({ assert }) => {
  let attempts = 0
  const transport: EvolutionTransport = async () => {
    attempts += 1
    throw new Error('synthetic network detail')
  }
  const client = new EvolutionClient(transport, {
    apiUrl: 'http://evolution.invalid',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  })

  assert.deepEqual(await client.configureWebhook('synthetic-instance'), {
    ok: false,
    code: 'request_failed',
  })
  assert.equal(attempts, 1)
})

test('creates the exact Evolution instance, verifies identity, then configures its webhook', async ({
  assert,
}) => {
  const requests: Array<{ url: URL; init: RequestInit }> = []
  const transport: EvolutionTransport = async (url, init) => {
    requests.push({ url, init })
    return requests.length === 1
      ? Response.json({ instance: { instanceName: 'gateway-fixture' } }, { status: 201 })
      : new Response(null, { status: 201 })
  }
  const client = new EvolutionClient(transport, {
    apiUrl: 'https://evolution.invalid',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  })
  assert.deepEqual(await client.provision({ instanceName: 'gateway-fixture' }), { kind: 'created' })
  assert.equal(requests.length, 2)
  assert.equal(requests[0]?.url.pathname, '/instance/create')
  assert.deepEqual(JSON.parse(String(requests[0]?.init.body)), {
    instanceName: 'gateway-fixture',
    integration: 'WHATSAPP-BAILEYS',
    qrcode: false,
  })
  assert.equal(requests[1]?.url.pathname, '/webhook/set/gateway-fixture')
})

test('rejects a mismatched Evolution instance identity without configuring its webhook', async ({
  assert,
}) => {
  let requests = 0
  const client = new EvolutionClient(
    async () => {
      requests += 1
      return Response.json({ instance: { instanceName: 'another-instance' } }, { status: 201 })
    },
    {
      apiUrl: 'https://evolution.invalid',
      apiKey: 'synthetic-api-key',
      webhookSecret: 'synthetic-webhook-secret',
    }
  )
  assert.deepEqual(await client.provision({ instanceName: 'gateway-fixture' }), { kind: 'failed' })
  assert.equal(requests, 1)
})

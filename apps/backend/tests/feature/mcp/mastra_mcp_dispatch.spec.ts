import { test } from '@japa/runner'
import { MastraMcpAdapter } from '../../../src/modules/mcp/infrastructure/adapters/mastra_mcp.adapter.js'
import { McpToolTransportStatus } from '../../../src/modules/mcp/application/enums/mcp_tool_transport_status.enum.js'
import { MastraMcpClient } from '../../../src/modules/projects/infrastructure/clients/mastra_mcp.client.js'
import type { DiscoveredMcpToolDto } from '../../../src/modules/projects/application/dtos/discovered_mcp_tool.dto.js'

const endpoint = 'http://localhost:9876/mcp'
const liveDeadline = () => Date.now() + 120_000
const schema = {
  type: 'object',
  properties: { value: { type: 'string' } },
  required: ['value'],
  additionalProperties: false,
}

function tool(annotations: DiscoveredMcpToolDto['annotations']): DiscoveredMcpToolDto {
  return { name: 'synthetic_effect', inputSchema: schema, annotations }
}

function fixture(options: {
  annotations: NonNullable<DiscoveredMcpToolDto['annotations']>
  loseFirstResponse?: boolean
  metadataResult?: boolean
  structuredResult?: boolean
}) {
  let calls = 0
  let effects = 0
  const fetch: typeof globalThis.fetch = async (_input, init) => {
    if (typeof init?.body !== 'string') throw new Error('Expected native JSON request body')
    const decoded: unknown = JSON.parse(init.body)
    if (
      decoded === null ||
      typeof decoded !== 'object' ||
      Array.isArray(decoded) ||
      !('method' in decoded) ||
      typeof decoded.method !== 'string'
    ) {
      throw new Error('Fixture expected one JSON-RPC request')
    }
    const message = decoded as { method: string; id: unknown }
    if (message.method === 'server/discover' || message.method === 'initialize') {
      return json(message.id, {
        protocolVersion: '2025-11-25',
        capabilities: { tools: {} },
        serverInfo: { name: 'synthetic', version: '1.0.0' },
      })
    }
    if (message.method === 'notifications/initialized') return new Response(null, { status: 202 })
    if (message.method === 'tools/list') {
      return json(message.id, {
        tools: [
          {
            name: 'synthetic_effect',
            inputSchema: schema,
            annotations: options.annotations,
          },
        ],
      })
    }
    if (message.method === 'tools/call') {
      calls++
      effects++
      if (options.loseFirstResponse && calls === 1) throw new TypeError('fetch failed')
      return json(
        message.id,
        options.metadataResult
          ? {
              content: [
                { type: 'text', text: 'safe text' },
                { type: 'image', data: 'aGVsbG8=', mimeType: 'image/png' },
                {
                  type: 'resource',
                  resource: {
                    uri: 'https://fixture.invalid/resource.txt',
                    mimeType: 'text/plain',
                    text: 'embedded resource fixture',
                  },
                },
              ],
              ...(options.structuredResult ? { structuredContent: { answer: 'structured' } } : {}),
              _meta: { secret: 'fixture metadata' },
            }
          : { content: [{ type: 'text', text: 'synthetic result' }] }
      )
    }
    throw new Error(`Unexpected method: ${message.method}`)
  }
  return {
    fetch,
    get calls() {
      return calls
    },
    get effects() {
      return effects
    },
  }
}

function json(id: unknown, result: unknown): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
    headers: { 'content-type': 'application/json' },
  })
}

test.group('Mastra MCP dispatch transport', () => {
  test('sends a healthy read-only call once and returns a bounded neutral result', async ({
    assert,
  }) => {
    const server = fixture({ annotations: { readOnlyHint: true } })
    const adapter = new MastraMcpAdapter(new MastraMcpClient(true), server.fetch)
    const original = tool({ readOnlyHint: true })

    assert.isTrue(adapter.validArguments(original, { value: 'ok' }))
    assert.isFalse(adapter.validArguments(original, {}))
    const result = await adapter.dispatch({
      endpoint,
      tool: original,
      args: { value: 'ok' },
      expiresAtMs: liveDeadline(),
    })

    assert.deepEqual(result, {
      status: McpToolTransportStatus.SUCCEEDED,
      result: { content: [{ type: 'text', text: 'synthetic result' }] },
    })
    assert.equal(server.calls, 1)
    assert.equal(server.effects, 1)
  })

  test('does not replay an uncertain read-only or idempotent call after response loss', async ({
    assert,
  }) => {
    for (const annotations of [{ readOnlyHint: true }, { idempotentHint: true }]) {
      const server = fixture({ annotations, loseFirstResponse: true })
      const adapter = new MastraMcpAdapter(new MastraMcpClient(true), server.fetch)
      const result = await adapter.dispatch({
        endpoint,
        tool: tool(annotations),
        args: { value: 'effect' },
        expiresAtMs: liveDeadline(),
      })

      assert.deepEqual(result, { status: McpToolTransportStatus.UNCERTAIN })
      assert.equal(server.calls, 1)
      assert.equal(server.effects, 1)
    }
  })

  test('fails closed when the discovered schema or approval annotations drift', async ({
    assert,
  }) => {
    const server = fixture({ annotations: { readOnlyHint: true } })
    const adapter = new MastraMcpAdapter(new MastraMcpClient(true), server.fetch)
    const result = await adapter.dispatch({
      endpoint,
      tool: tool({ readOnlyHint: false }),
      args: { value: 'effect' },
      expiresAtMs: liveDeadline(),
    })

    assert.deepEqual(result, { status: McpToolTransportStatus.FAILED })
    assert.equal(server.calls, 0)
    assert.equal(server.effects, 0)
  })

  test('rejects a disallowed destination before sending any MCP request', async ({ assert }) => {
    const server = fixture({ annotations: { readOnlyHint: true } })
    const adapter = new MastraMcpAdapter(new MastraMcpClient(true), server.fetch)
    const result = await adapter.dispatch({
      endpoint: 'http://192.168.1.20/mcp',
      tool: tool({ readOnlyHint: true }),
      args: { value: 'effect' },
      expiresAtMs: liveDeadline(),
    })

    assert.deepEqual(result, { status: McpToolTransportStatus.FAILED })
    assert.equal(server.calls, 0)
    assert.equal(server.effects, 0)
  })

  test('returns text only and omits SDK metadata and embedded binary/resource content', async ({
    assert,
  }) => {
    const server = fixture({
      annotations: { readOnlyHint: true },
      metadataResult: true,
    })
    const adapter = new MastraMcpAdapter(new MastraMcpClient(true), server.fetch)
    const result = await adapter.dispatch({
      endpoint,
      tool: tool({ readOnlyHint: true }),
      args: { value: 'safe' },
      expiresAtMs: liveDeadline(),
    })

    assert.deepEqual(result, {
      status: McpToolTransportStatus.SUCCEEDED,
      result: { content: [{ type: 'text', text: 'safe text' }] },
    })
    assert.isFalse(JSON.stringify(result).includes('fixture metadata'))
    assert.isFalse(JSON.stringify(result).includes('aGVsbG8='))
    assert.isFalse(JSON.stringify(result).includes('embedded resource fixture'))
    assert.isFalse(JSON.stringify(result).includes('https://fixture.invalid/resource.txt'))
    assert.equal(server.calls, 1)
  })

  test('preserves safe structured content without SDK metadata', async ({ assert }) => {
    const server = fixture({
      annotations: { readOnlyHint: true },
      metadataResult: true,
      structuredResult: true,
    })
    const adapter = new MastraMcpAdapter(new MastraMcpClient(true), server.fetch)
    const result = await adapter.dispatch({
      endpoint,
      tool: tool({ readOnlyHint: true }),
      args: { value: 'safe' },
      expiresAtMs: liveDeadline(),
    })

    assert.deepEqual(result, {
      status: McpToolTransportStatus.SUCCEEDED,
      result: { answer: 'structured' },
    })
    assert.isFalse(JSON.stringify(result).includes('fixture metadata'))
  })

  test('does not admit a physical call after the receipt authorization expires', async ({
    assert,
  }) => {
    const original = tool({ readOnlyHint: true })
    const server = fixture({ annotations: { readOnlyHint: true } })
    const adapter = new MastraMcpAdapter(new MastraMcpClient(true), server.fetch)
    const result = await adapter.dispatch({
      endpoint,
      tool: original,
      args: { value: 'expired' },
      expiresAtMs: Date.now() - 1,
    })

    assert.deepEqual(result, { status: McpToolTransportStatus.FAILED })
    assert.equal(server.calls, 0)
    assert.equal(server.effects, 0)
  })
})

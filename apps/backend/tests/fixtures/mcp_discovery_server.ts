import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { ToolAnnotations } from '@mastra/mcp'

export type McpDiscoveryFixtureOptions = {
  mode?:
    'normal' | 'initializationFailed' | 'discoveryFailed' | 'authorizationRequired' | 'redirect'
  names?: string[]
  annotations?: Record<string, ToolAnnotations>
  redirectTo?: string
}

export type McpDiscoveryFixture = {
  endpoint: string
  requests: readonly { method: string; cursor?: string }[]
  setTools(names: string[]): void
  close(): Promise<void>
}

type RpcRequest = {
  id?: string | number
  method?: string
  params?: unknown
}

function isRpcRequest(value: unknown): value is RpcRequest {
  return (
    value !== null &&
    typeof value === 'object' &&
    'method' in value &&
    typeof value.method === 'string'
  )
}

function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { 'content-type': 'application/json' })
  response.end(JSON.stringify(body))
}

export async function startMcpDiscoveryServer(
  options: McpDiscoveryFixtureOptions = {}
): Promise<McpDiscoveryFixture> {
  const requests: { method: string; cursor?: string }[] = []
  let names = [...(options.names ?? ['fixture_tool'])]
  const server = createServer(async (request: IncomingMessage, response: ServerResponse) => {
    if (request.method !== 'POST') {
      response.writeHead(405)
      response.end()
      return
    }
    if (options.mode === 'redirect') {
      requests.push({ method: request.method })
      response.writeHead(307, {
        location: options.redirectTo ?? 'http://127.0.0.1:1/redirect-target',
      })
      response.end()
      return
    }
    if (options.mode === 'authorizationRequired') {
      requests.push({ method: request.method })
      response.writeHead(401, {
        'www-authenticate':
          'Bearer resource_metadata="https://auth.example.test/.well-known/oauth-protected-resource"',
      })
      response.end()
      return
    }
    let rawBody = ''
    for await (const chunk of request) rawBody += chunk.toString()
    let rpc: RpcRequest
    try {
      const raw: unknown = JSON.parse(rawBody)
      if (!isRpcRequest(raw)) throw new Error('invalid MCP request')
      rpc = raw
    } catch {
      response.writeHead(400)
      response.end()
      return
    }
    const params = rpc.params !== null && typeof rpc.params === 'object' ? rpc.params : undefined
    const cursor =
      params !== undefined && 'cursor' in params && typeof params.cursor === 'string'
        ? params.cursor
        : undefined
    requests.push({
      method: rpc.method ?? '',
      ...(cursor === undefined ? {} : { cursor }),
    })
    if (rpc.method === 'notifications/initialized') {
      response.writeHead(202)
      response.end()
      return
    }
    if (options.mode === 'initializationFailed' && rpc.method === 'initialize') {
      sendJson(response, 400, {
        jsonrpc: '2.0',
        id: rpc.id,
        error: { code: -32000, message: 'fixture initialization failure' },
      })
      return
    }
    if (options.mode === 'discoveryFailed' && rpc.method === 'tools/list') {
      sendJson(response, 400, {
        jsonrpc: '2.0',
        id: rpc.id,
        error: { code: -32000, message: 'fixture discovery failure' },
      })
      return
    }
    if (rpc.method === 'initialize') {
      sendJson(response, 200, {
        jsonrpc: '2.0',
        id: rpc.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'isolated-discovery-fixture', version: '1.0.0' },
        },
      })
      return
    }
    if (rpc.method === 'tools/list') {
      const index = cursor === undefined ? 0 : Number(cursor.replace(/^page-/, ''))
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        (cursor !== undefined && cursor !== `page-${index}`)
      ) {
        sendJson(response, 400, {
          jsonrpc: '2.0',
          id: rpc.id,
          error: { code: -32602, message: 'invalid cursor' },
        })
        return
      }
      const toolName = names[index]
      sendJson(response, 200, {
        jsonrpc: '2.0',
        id: rpc.id,
        result: {
          tools: toolName
            ? [
                {
                  name: toolName,
                  description: `Fixture tool ${toolName}`,
                  inputSchema: {
                    type: 'object',
                    properties: { query: { type: 'string' } },
                    required: ['query'],
                  },
                  ...(options.annotations?.[toolName] === undefined
                    ? {}
                    : { annotations: options.annotations[toolName] }),
                },
              ]
            : [],
          ...(index + 1 < names.length ? { nextCursor: `page-${index + 1}` } : {}),
        },
      })
      return
    }
    sendJson(response, 400, {
      jsonrpc: '2.0',
      id: rpc.id,
      error: { code: -32601, message: 'unsupported fixture method' },
    })
  })

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const address = server.address()
  if (!address || typeof address === 'string')
    throw new Error('MCP fixture did not bind a TCP port')

  return {
    endpoint: `http://127.0.0.1:${address.port}/mcp`,
    requests,
    setTools(nextNames) {
      names = [...nextNames]
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      }),
  }
}

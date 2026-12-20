import { MCPClient } from '@mastra/mcp'
import { toStandardSchema } from '@mastra/core/schema'
import { validateToolInput } from '@mastra/core/tools'
import { McpToolTransportContract } from '../../application/contracts/mcp_tool_transport.contract.js'
import { McpToolTransportStatus } from '../../application/enums/mcp_tool_transport_status.enum.js'
import { JsonHelper } from '../../application/helpers/json.helper.js'
import type {
  DiscoveredMcpToolDto,
  MastraMcpClient,
  McpJsonObject,
  McpJsonValue,
} from '../../../projects/api.js'
import type { McpToolTransportInput } from '../../application/types/mcp_tool_transport_input.type.js'
import type { McpToolTransportOutcome } from '../../application/types/mcp_tool_transport_outcome.type.js'

const MAX_RESULT_BYTES = 32_768
const MAX_RESULT_DEPTH = 32
const allowedMethods = new Set([
  'server/discover',
  'initialize',
  'tools/list',
  'notifications/initialized',
  'notifications/cancelled',
  'notifications/progress',
])

function canonicalJson(value: unknown, maxDepth: number): string | undefined {
  return JsonHelper.isJsonValue(value, maxDepth, 1024) ? JsonHelper.canonical(value) : undefined
}

function textBlocks(content: readonly unknown[]): McpJsonValue {
  return {
    content: content.flatMap((item) =>
      item !== null &&
      typeof item === 'object' &&
      'type' in item &&
      item.type === 'text' &&
      'text' in item &&
      typeof item.text === 'string'
        ? [{ type: 'text', text: item.text }]
        : []
    ),
  }
}

function safeToolResult(raw: unknown): McpJsonValue | undefined {
  let candidate = raw
  if (raw !== null && typeof raw === 'object') {
    if ('structuredContent' in raw && raw.structuredContent !== undefined) {
      candidate = raw.structuredContent
    } else if ('content' in raw && Array.isArray(raw.content)) {
      candidate = textBlocks(raw.content)
    } else if (!Array.isArray(raw) && '_meta' in raw) {
      candidate = Object.fromEntries(Object.entries(raw).filter(([key]) => key !== '_meta'))
    }
  }
  const serialized = canonicalJson(candidate, MAX_RESULT_DEPTH)
  if (serialized === undefined || Buffer.byteLength(serialized) > MAX_RESULT_BYTES) return undefined
  // Copy JSON data only: executable tool results may carry non-enumerable SDK metadata.
  const plain: unknown = JSON.parse(serialized)
  return JsonHelper.isJsonValue(plain, MAX_RESULT_DEPTH, 1024) ? plain : undefined
}

function isToolCall(value: unknown): value is {
  method: 'tools/call'
  params?: { name?: unknown; arguments?: unknown }
} {
  return (
    value !== null &&
    typeof value === 'object' &&
    'method' in value &&
    value.method === 'tools/call'
  )
}

export class MastraMcpAdapter extends McpToolTransportContract {
  constructor(
    private readonly policyClient: MastraMcpClient,
    private readonly transport?: typeof fetch
  ) {
    super()
  }

  validArguments(tool: DiscoveredMcpToolDto, args: McpJsonObject): boolean {
    try {
      const schema = toStandardSchema(tool.inputSchema)
      return !validateToolInput(schema, args, tool.name).error
    } catch {
      return false
    }
  }

  async dispatch(input: McpToolTransportInput): Promise<McpToolTransportOutcome> {
    const expectedArguments = canonicalJson(input.args, 64)
    const expectedSchema = canonicalJson(input.tool.inputSchema, 64)
    const expectedAnnotations = canonicalJson(input.tool.annotations ?? {}, 64)
    if (
      expectedArguments === undefined ||
      expectedSchema === undefined ||
      expectedAnnotations === undefined ||
      !Number.isFinite(input.expiresAtMs)
    ) {
      return { status: McpToolTransportStatus.FAILED }
    }
    let endpoint: URL
    try {
      endpoint = new URL(input.endpoint)
    } catch {
      return { status: McpToolTransportStatus.FAILED }
    }
    let dispatchActive = false
    let gateSpent = false
    let sendStarted = false
    let resultReceived = false
    let result: McpJsonValue | undefined
    let guardedFetch: typeof fetch
    try {
      guardedFetch = this.policyClient.createFetchWithPolicy(
        input.endpoint,
        undefined,
        async (requestUrl, init) => {
          if (init?.method === 'POST' && typeof init.body === 'string') {
            // The outer gate has already validated the JSON and rejected batched tool calls.
            const message: unknown = JSON.parse(init.body)
            if (isToolCall(message)) {
              // DNS and connection preparation can consume the remaining authorization window.
              if (Date.now() >= input.expiresAtMs)
                throw new Error('MCP dispatch authorization expired')
              sendStarted = true
            }
          }
          if (!this.transport) return fetch(requestUrl, init)
          return this.transport(requestUrl, init)
        }
      )
    } catch {
      return { status: McpToolTransportStatus.FAILED }
    }
    const fetchWithGate: typeof fetch = async (requestInput, init) => {
      const requestUrl = new URL(
        requestInput instanceof Request ? requestInput.url : requestInput.toString()
      )
      if (requestUrl.href !== endpoint.href) throw new Error('MCP endpoint changed')
      const method = (init?.method ?? 'GET').toUpperCase()
      if (method !== 'POST') return guardedFetch(requestInput, init)
      if (typeof init?.body !== 'string') throw new Error('MCP POST body rejected')
      let decoded: unknown
      try {
        decoded = JSON.parse(init.body)
      } catch {
        throw new Error('MCP POST body rejected')
      }
      const messages = Array.isArray(decoded) ? decoded : [decoded]
      if (
        messages.length === 0 ||
        messages.some(
          (message) =>
            message === null ||
            typeof message !== 'object' ||
            !('method' in message) ||
            typeof message.method !== 'string'
        )
      ) {
        throw new Error('MCP POST message rejected')
      }
      const calls = messages.filter(isToolCall)
      if (calls.length > 0) {
        const call = calls[0]
        if (
          !dispatchActive ||
          gateSpent ||
          messages.length !== 1 ||
          calls.length !== 1 ||
          call.params?.name !== input.tool.name ||
          canonicalJson(call.params?.arguments, 64) !== expectedArguments
        ) {
          throw new Error('MCP dispatch gate rejected request')
        }
        gateSpent = true
      } else if (
        messages.some(
          (message) =>
            !allowedMethods.has(message.method) && !message.method.startsWith('notifications/')
        )
      ) {
        throw new Error('MCP POST method rejected')
      }
      return guardedFetch(requestInput, init)
    }
    const client = new MCPClient({
      id: `mcp-dispatch-${crypto.randomUUID()}`,
      registerProcessHooks: false,
      servers: {
        endpoint: {
          url: endpoint,
          protocolVersion: 'legacy',
          allowedHosts: [endpoint.host],
          fetch: fetchWithGate,
        },
      },
    })
    try {
      const discovered = await client.listToolDefinitionsWithErrors()
      const current = discovered.definitions.endpoint?.[input.tool.name]
      if (
        discovered.errorDetails.endpoint ||
        !current ||
        current.name !== input.tool.name ||
        canonicalJson(current.inputSchema, 64) !== expectedSchema ||
        canonicalJson(current.annotations ?? {}, 64) !== expectedAnnotations ||
        !this.validArguments(input.tool, input.args)
      ) {
        return { status: McpToolTransportStatus.FAILED }
      }
      const tool = await client.toolFromDefinition({ serverName: 'endpoint', definition: current })
      if (typeof tool.execute !== 'function') {
        return { status: McpToolTransportStatus.FAILED }
      }
      dispatchActive = true
      try {
        const raw = await tool.execute(input.args, {})
        if (raw !== null && typeof raw === 'object' && 'isError' in raw && raw.isError === true) {
          return { status: McpToolTransportStatus.FAILED }
        }
        result = safeToolResult(raw)
        if (result === undefined) {
          return {
            status: sendStarted ? McpToolTransportStatus.UNCERTAIN : McpToolTransportStatus.FAILED,
          }
        }
        resultReceived = true
      } catch {
        return {
          status: sendStarted ? McpToolTransportStatus.UNCERTAIN : McpToolTransportStatus.FAILED,
        }
      } finally {
        dispatchActive = false
      }
      if (!resultReceived || result === undefined) {
        return { status: McpToolTransportStatus.FAILED }
      }
      return { status: McpToolTransportStatus.SUCCEEDED, result }
    } catch {
      return {
        status: sendStarted ? McpToolTransportStatus.UNCERTAIN : McpToolTransportStatus.FAILED,
      }
    } finally {
      await client.disconnect().catch(() => undefined)
    }
  }
}

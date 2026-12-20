import { lookup } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'
import { addAbortListener } from 'node:events'
import { randomUUID } from 'node:crypto'
import { MCPClient, type ToolAnnotations } from '@mastra/mcp'
import { noopLogger } from '@mastra/core/logger'
import { McpDiscoveryContract } from '../../application/contracts/mcp_discovery.contract.js'
import type { McpTransportDiscoveryResult } from '../../application/contracts/mcp_discovery.contract.js'
import type {
  DiscoveredMcpToolDto,
  McpJsonObject,
  McpJsonValue,
} from '../../application/dtos/discovered_mcp_tool.dto.js'

const REQUEST_TIMEOUT_MS = 8_000
const TOTAL_TIMEOUT_MS = 15_000

const blockedAddresses = new BlockList()
for (const [subnet, prefix, family] of [
  ['0.0.0.0', 8, 'ipv4'],
  ['10.0.0.0', 8, 'ipv4'],
  ['100.64.0.0', 10, 'ipv4'],
  ['127.0.0.0', 8, 'ipv4'],
  ['169.254.0.0', 16, 'ipv4'],
  ['172.16.0.0', 12, 'ipv4'],
  ['192.0.0.0', 24, 'ipv4'],
  ['192.0.2.0', 24, 'ipv4'],
  ['192.168.0.0', 16, 'ipv4'],
  ['198.18.0.0', 15, 'ipv4'],
  ['198.51.100.0', 24, 'ipv4'],
  ['203.0.113.0', 24, 'ipv4'],
  ['224.0.0.0', 4, 'ipv4'],
  ['240.0.0.0', 4, 'ipv4'],
  ['::', 128, 'ipv6'],
  ['::1', 128, 'ipv6'],
  ['::ffff:0:0', 96, 'ipv6'],
  ['64:ff9b::', 96, 'ipv6'],
  ['64:ff9b:1::', 48, 'ipv6'],
  ['100::', 64, 'ipv6'],
  ['2001::', 23, 'ipv6'],
  ['2001:db8::', 32, 'ipv6'],
  ['2002::', 16, 'ipv6'],
  ['fc00::', 7, 'ipv6'],
  ['fe80::', 10, 'ipv6'],
  ['ff00::', 8, 'ipv6'],
] as const)
  blockedAddresses.addSubnet(subnet, prefix, family)

const publicIpv6 = new BlockList()
publicIpv6.addSubnet('2000::', 3, 'ipv6')

function isJsonValue(value: unknown, depth = 0): value is McpJsonValue {
  if (depth > 64) return false
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true
  if (typeof value === 'number') return Number.isFinite(value)
  if (Array.isArray(value)) return value.every((entry) => isJsonValue(entry, depth + 1))
  if (typeof value !== 'object') return false
  return Object.values(value).every((entry) => isJsonValue(entry, depth + 1))
}

function isJsonObject(value: unknown): value is McpJsonObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && isJsonValue(value)
}

function isLoopbackAddress(address: string): boolean {
  const family = isIP(address)
  return family === 4 ? address.startsWith('127.') : family === 6 && address === '::1'
}

function isPublicAddress(address: string): boolean {
  const family = isIP(address)
  if (family === 4) return !blockedAddresses.check(address, 'ipv4')
  return (
    family === 6 && publicIpv6.check(address, 'ipv6') && !blockedAddresses.check(address, 'ipv6')
  )
}

async function resolveAllowedAddresses(
  hostname: string,
  allowLocal: boolean,
  signal: AbortSignal
): Promise<boolean> {
  try {
    const normalized = hostname.replace(/^\[|\]$/g, '')
    const resolving = isIP(normalized)
      ? Promise.resolve([{ address: normalized, family: isIP(normalized) }])
      : lookup(normalized, { all: true, verbatim: true })
    let disposeAbortListener: (() => void) | undefined
    const addresses = await Promise.race([
      resolving,
      new Promise<never>((_, reject) => {
        if (signal.aborted) reject(signal.reason)
        else {
          const disposable = addAbortListener(signal, () => reject(signal.reason))
          disposeAbortListener = () => disposable[Symbol.dispose]()
        }
      }),
    ]).finally(() => disposeAbortListener?.())
    return (
      addresses.length > 0 &&
      addresses.every(({ address }) =>
        allowLocal ? isLoopbackAddress(address) : isPublicAddress(address)
      )
    )
  } catch {
    return false
  }
}

function hasBearerChallenge(header: string | null): boolean {
  return header !== null && /(?:^|,)\s*Bearer(?:\s|$)/i.test(header)
}

function isAuthResource(header: string | null): boolean {
  return header !== null && /resource_metadata\s*=/i.test(header)
}

function isToolListRequest(init?: RequestInit): boolean {
  if (init?.method !== 'POST' || typeof init.body !== 'string') return false

  try {
    const message: unknown = JSON.parse(init.body)
    return (
      message !== null &&
      typeof message === 'object' &&
      'method' in message &&
      message.method === 'tools/list'
    )
  } catch {
    return false
  }
}

export class MastraMcpClient extends McpDiscoveryContract {
  constructor(private readonly allowLocalHttp: boolean) {
    super()
  }

  createFetchWithPolicy(
    endpoint: string,
    onResponse?: (response: Response) => void,
    transport: typeof fetch = fetch
  ): typeof fetch {
    const url = new URL(endpoint)
    const normalizedHost = url.hostname.replace(/^\[|\]$/g, '')
    const allowLocal =
      this.allowLocalHttp && (normalizedHost === 'localhost' || isLoopbackAddress(normalizedHost))
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username.length > 0 ||
      url.password.length > 0 ||
      endpoint.includes('#') ||
      (url.protocol === 'http:' && !allowLocal)
    ) {
      throw new Error('MCP destination rejected')
    }
    const deadline = AbortSignal.timeout(TOTAL_TIMEOUT_MS)
    return async (input, init) => {
      const requestUrl = new URL(input instanceof Request ? input.url : input.toString())
      if (requestUrl.origin !== url.origin) throw new Error('MCP origin changed')
      const signal = init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline
      if (signal.aborted || !(await resolveAllowedAddresses(url.hostname, allowLocal, signal))) {
        throw new Error('MCP destination check failed')
      }
      const response = await transport(requestUrl, {
        ...init,
        redirect: 'error',
        credentials: 'omit',
        signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
      })
      onResponse?.(response)
      return response
    }
  }

  async discover(endpoint: string): Promise<McpTransportDiscoveryResult> {
    let url: URL
    try {
      url = new URL(endpoint)
    } catch {
      return { status: 'connectionFailed' }
    }
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username.length > 0 ||
      url.password.length > 0 ||
      endpoint.includes('#')
    ) {
      return { status: 'connectionFailed' }
    }

    const normalizedHost = url.hostname.replace(/^\[|\]$/g, '')
    const allowLocal =
      this.allowLocalHttp && (normalizedHost === 'localhost' || isLoopbackAddress(normalizedHost))
    if (url.protocol === 'http:' && !allowLocal) {
      return { status: 'connectionFailed' }
    }

    let receivedResponse = false
    let attemptedToolsList = false
    let authorizationStatus = false
    let bearerChallenge = false
    let resourceMetadataAdvertised = false
    const fetchWithPolicy = this.createFetchWithPolicy(endpoint, (response) => {
      receivedResponse = true
      const challenge = response.headers.get('www-authenticate')
      if (response.status === 401 || response.status === 403) {
        authorizationStatus ||= response.status === 401 || hasBearerChallenge(challenge)
        bearerChallenge ||= hasBearerChallenge(challenge)
        resourceMetadataAdvertised ||= isAuthResource(challenge)
      }
    })
    const discoveryFetch: typeof fetch = async (input, init) => {
      attemptedToolsList ||= isToolListRequest(init)
      return fetchWithPolicy(input, init)
    }

    const failure = (httpStatus?: number): McpTransportDiscoveryResult => {
      if (authorizationStatus || httpStatus === 401 || (httpStatus === 403 && bearerChallenge)) {
        return { status: 'authorizationRequired', bearerChallenge, resourceMetadataAdvertised }
      }
      if (attemptedToolsList) return { status: 'discoveryFailed' }
      if (receivedResponse) return { status: 'initializationFailed' }
      return { status: 'connectionFailed' }
    }

    const client = new MCPClient({
      id: randomUUID(),
      servers: {
        endpoint: {
          url,
          protocolVersion: 'legacy',
          allowedHosts: [url.host],
          connectTimeout: REQUEST_TIMEOUT_MS,
          logger: () => undefined,
          fetch: discoveryFetch,
        },
      },
      timeout: REQUEST_TIMEOUT_MS,
      registerProcessHooks: false,
    })
    client.__setLogger(noopLogger)
    try {
      const result = await client.listToolDefinitionsWithErrors({
        perServerTimeoutMs: REQUEST_TIMEOUT_MS,
      })
      const detail = result.errorDetails.endpoint
      const definitions = result.definitions.endpoint
      if (detail || !definitions) return failure(detail?.httpStatus)

      const tools: DiscoveredMcpToolDto[] = []
      for (const { name, description, inputSchema, annotations } of Object.values(definitions)) {
        if (!isJsonObject(inputSchema)) return { status: 'discoveryFailed' }
        tools.push({
          name,
          inputSchema,
          ...(description === undefined ? {} : { description }),
          ...(annotations === undefined ? {} : { annotations: mapAnnotations(annotations) }),
        })
      }
      return { status: 'ok', tools }
    } catch {
      return failure()
    } finally {
      await client.disconnect().catch(() => undefined)
    }
  }
}

function mapAnnotations(
  annotations: ToolAnnotations
): NonNullable<DiscoveredMcpToolDto['annotations']> {
  return {
    ...(annotations.title === undefined ? {} : { title: annotations.title }),
    ...(annotations.readOnlyHint === undefined ? {} : { readOnlyHint: annotations.readOnlyHint }),
    ...(annotations.destructiveHint === undefined
      ? {}
      : { destructiveHint: annotations.destructiveHint }),
    ...(annotations.idempotentHint === undefined
      ? {}
      : { idempotentHint: annotations.idempotentHint }),
    ...(annotations.openWorldHint === undefined
      ? {}
      : { openWorldHint: annotations.openWorldHint }),
  }
}

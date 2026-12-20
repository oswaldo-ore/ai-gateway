import type { DiscoveredMcpToolDto } from '../dtos/discovered_mcp_tool.dto.js'

export type McpTransportDiscoveryResult =
  | Readonly<{ status: 'ok'; tools: readonly DiscoveredMcpToolDto[] }>
  | Readonly<{
      status: 'authorizationRequired'
      bearerChallenge: boolean
      resourceMetadataAdvertised: boolean
    }>
  | Readonly<{
      status: 'connectionFailed' | 'initializationFailed' | 'discoveryFailed'
    }>

export abstract class McpDiscoveryContract {
  abstract discover(endpoint: string): Promise<McpTransportDiscoveryResult>
}

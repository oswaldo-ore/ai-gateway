import type { DiscoveredMcpToolDto } from './discovered_mcp_tool.dto.js'

export type ProjectMcpDiscoveryDto =
  | Readonly<{
      status: 'ok'
      tools: readonly DiscoveredMcpToolDto[]
      endpointFingerprint: string
    }>
  | Readonly<{ status: 'endpointNotConfigured'; message: string }>
  | Readonly<{ status: 'projectNotFound'; message: string }>
  | Readonly<{ status: 'projectInactive'; message: string }>
  | Readonly<{
      status: 'authorizationRequired'
      message: string
      bearerChallenge: boolean
      resourceMetadataAdvertised: boolean
    }>
  | Readonly<{ status: 'connectionFailed'; message: string }>
  | Readonly<{ status: 'initializationFailed'; message: string }>
  | Readonly<{ status: 'discoveryFailed'; message: string }>

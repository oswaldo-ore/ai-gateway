import type { ProjectConfigDto } from './project_config.dto.js'

export type ProjectDto = Readonly<{
  id: string
  name: string
  isActive: boolean
  mcpEndpoint: string | null
  config: ProjectConfigDto
}>

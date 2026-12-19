import type { ProjectDto } from './project.dto.js'

export type ProvisionedProjectDto = Readonly<{ project: ProjectDto; secret: string }>

import type { SearchResultDto } from '../../../../shared/application/dtos/search_result.dto.js'
import type { ProjectDto } from './project.dto.js'
import type { ProjectSummaryDto } from './project_summary.dto.js'
import type { ProjectTokenStatusDto } from './project_token_status.dto.js'

export type ProjectEditorDto = Readonly<{
  project: ProjectDto
  token: ProjectTokenStatusDto | null
  result: SearchResultDto<ProjectSummaryDto>
}>

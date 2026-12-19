import { inject } from '@adonisjs/core'
import { ValidationError } from '@vinejs/vine'
import type { SearchResultDto } from '../../../../shared/application/dtos/search_result.dto.js'
import { ProjectSearchRepository } from '../../infrastructure/repositories/project_search.repository.js'
import type { ProjectSummaryDto } from '../dtos/project_summary.dto.js'
import type { SearchProjectsDto } from '../dtos/search_projects.dto.js'

@inject()
export class SearchProjectsAction {
  constructor(private readonly projects: ProjectSearchRepository) {}

  async execute(dto: SearchProjectsDto): Promise<SearchResultDto<ProjectSummaryDto>> {
    if (!dto.paginate) {
      throw new ValidationError([
        {
          field: 'paginate',
          rule: 'paginationRequired',
          message: 'Project search requires pagination.',
        },
      ])
    }

    return this.projects.findProjects(dto)
  }
}

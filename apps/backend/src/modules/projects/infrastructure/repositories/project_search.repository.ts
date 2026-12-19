import db from '@adonisjs/lucid/services/db'
import type { DatabaseQueryBuilderContract } from '@adonisjs/lucid/types/querybuilder'
import type { SearchResultDto } from '../../../../shared/application/dtos/search_result.dto.js'
import { SearchRepository } from '../../../../shared/infrastructure/repositories/search.repository.js'
import type { ProjectSummaryDto } from '../../application/dtos/project_summary.dto.js'
import type { SearchProjectsDto } from '../../application/dtos/search_projects.dto.js'
import Project from '../models/project.model.js'

type ProjectRow = { id: string; name: string; is_active: boolean }
type ProjectQuery = DatabaseQueryBuilderContract<ProjectRow>
type ProjectSort = NonNullable<SearchProjectsDto['sort']>

export class ProjectSearchRepository extends SearchRepository<
  ProjectRow,
  ProjectSummaryDto,
  Required<SearchProjectsDto['filters']>,
  ProjectSort['key'],
  void
> {
  findProjects(dto: SearchProjectsDto): Promise<SearchResultDto<ProjectSummaryDto>> {
    return this.search(dto, undefined)
  }

  protected newSearchQuery(): ProjectQuery {
    return db.query<ProjectRow>().from(Project.table).select('id', 'name', 'is_active')
  }

  protected filters() {
    return {
      name: this.filterByName.bind(this),
      isActive: this.filterByIsActive.bind(this),
    }
  }

  protected sorts() {
    return { id: this.sortById.bind(this), name: this.sortByName.bind(this) }
  }

  protected defaultSort(): ProjectSort {
    return { key: 'name', direction: 'asc' }
  }

  protected stableSort(): ProjectSort {
    return { key: 'id', direction: 'asc' }
  }

  protected mapRow(row: ProjectRow): ProjectSummaryDto {
    return { id: row.id, name: row.name, isActive: row.is_active }
  }

  private filterByName(query: ProjectQuery, value: string): void {
    // PostgreSQL uses backslash to escape LIKE metacharacters in the bound pattern.
    const literal = value.replace(/[\\%_]/g, '\\$&')
    query.whereILike('name', `%${literal}%`)
  }

  private filterByIsActive(query: ProjectQuery, value: boolean): void {
    query.where('is_active', value)
  }

  private sortById(query: ProjectQuery, direction: ProjectSort['direction']): void {
    query.orderBy('id', direction)
  }

  private sortByName(query: ProjectQuery, direction: ProjectSort['direction']): void {
    query.orderBy('name', direction)
  }
}

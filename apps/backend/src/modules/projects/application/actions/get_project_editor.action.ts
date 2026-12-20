import { inject } from '@adonisjs/core'
import type { GetProjectDto } from '../dtos/get_project.dto.js'
import type { ProjectEditorDto } from '../dtos/project_editor.dto.js'
import type { SearchProjectsDto } from '../dtos/search_projects.dto.js'
import { GetProjectAction } from './get_project.action.js'
import { ListProjectTokenAction } from './list_project_token.action.js'
import { SearchProjectsAction } from './search_projects.action.js'

@inject()
export class GetProjectEditorAction {
  constructor(
    private readonly getProject: GetProjectAction,
    private readonly listProjectToken: ListProjectTokenAction,
    private readonly searchProjects: SearchProjectsAction
  ) {}

  async execute(
    projectInput: GetProjectDto,
    searchInput: SearchProjectsDto
  ): Promise<ProjectEditorDto | null> {
    const project = await this.getProject.execute(projectInput)
    if (!project) return null

    const token = await this.listProjectToken.execute(projectInput)
    const result = await this.searchProjects.execute(searchInput)
    return { project, token, result }
  }
}

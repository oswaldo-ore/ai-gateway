import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { GetProjectAction } from '../../../src/modules/projects/application/actions/get_project.action.js'
import { GetProjectEditorAction } from '../../../src/modules/projects/application/actions/get_project_editor.action.js'
import { ListProjectTokenAction } from '../../../src/modules/projects/application/actions/list_project_token.action.js'
import { SearchProjectsAction } from '../../../src/modules/projects/application/actions/search_projects.action.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import type { ProjectSummaryDto } from '../../../src/modules/projects/application/dtos/project_summary.dto.js'
import type { ProjectTokenStatusDto } from '../../../src/modules/projects/application/dtos/project_token_status.dto.js'
import { SearchProjectsDto } from '../../../src/modules/projects/application/dtos/search_projects.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { ProjectSearchRepository } from '../../../src/modules/projects/infrastructure/repositories/project_search.repository.js'
import { ProjectTokenRepository } from '../../../src/modules/projects/infrastructure/repositories/project_token.repository.js'
import type { SearchResultDto } from '../../../src/shared/application/dtos/search_result.dto.js'

test('loads the project editor and skips the remaining lookups when the project is missing', async ({
  assert,
}) => {
  const id = randomUUID()
  const project: ProjectDto = {
    id,
    name: 'Fixture',
    isActive: true,
    mcpEndpoint: null,
    config: { agentName: 'Agent', systemPrompt: 'Prompt', model: 'fixture-model', revision: 1 },
  }
  const token: ProjectTokenStatusDto = {
    projectId: id,
    name: project.name,
    isActive: project.isActive,
    hasToken: false,
  }
  const result: SearchResultDto<ProjectSummaryDto> = {
    data: [{ id, name: project.name, isActive: project.isActive }],
    metadata: { total: 1, currentPage: 1, perPage: 20, lastPage: 1 },
  }
  const search = await SearchProjectsDto.from({ filters: { name: '  Fixture  ' } })
  const calls: string[] = []
  const projects = new (class extends ProjectRepository {
    override async get(projectId: string): Promise<ProjectDto | null> {
      calls.push('project')
      return projectId === id ? project : null
    }
  })()
  const tokens = new (class extends ProjectTokenRepository {
    override async status(projectId: string): Promise<ProjectTokenStatusDto | null> {
      calls.push('credential status')
      assert.equal(projectId, id)
      return token
    }
  })()
  const searchRepository = new (class extends ProjectSearchRepository {
    override async findProjects(input: SearchProjectsDto): Promise<typeof result> {
      calls.push('search')
      assert.strictEqual(input, search)
      assert.equal(input.filters.name, 'Fixture')
      return result
    }
  })()
  const action = new GetProjectEditorAction(
    new GetProjectAction(projects),
    new ListProjectTokenAction(tokens),
    new SearchProjectsAction(searchRepository)
  )

  assert.deepEqual(await action.execute(await GetProjectDto.from({ id }), search), {
    project,
    token,
    result,
  })
  assert.deepEqual(calls, ['project', 'credential status', 'search'])

  calls.length = 0
  assert.isNull(await action.execute(await GetProjectDto.from({ id: randomUUID() }), search))
  assert.deepEqual(calls, ['project'])
})

test('rejects invalid project IDs and search criteria at the editor input boundary', async ({
  assert,
}) => {
  await assert.rejects(() => GetProjectDto.from({ id: 'invalid' }), ValidationError)
  await assert.rejects(
    () => SearchProjectsDto.from({ sort: { key: 'model', direction: 'asc' } }),
    ValidationError
  )
})

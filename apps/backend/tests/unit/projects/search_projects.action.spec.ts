import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import type { SearchResultDto } from '../../../src/shared/application/dtos/search_result.dto.js'
import { SearchProjectsAction } from '../../../src/modules/projects/application/actions/search_projects.action.js'
import type { ProjectSummaryDto } from '../../../src/modules/projects/application/dtos/project_summary.dto.js'
import { SearchProjectsDto } from '../../../src/modules/projects/application/dtos/search_projects.dto.js'
import { ProjectSearchRepository } from '../../../src/modules/projects/infrastructure/repositories/project_search.repository.js'

test('returns a page of summaries and rejects unpaginated search before querying', async ({
  assert,
}) => {
  const page: SearchResultDto<ProjectSummaryDto> = {
    data: [{ id: randomUUID(), name: 'Fixture', isActive: false }],
    metadata: { total: 1, currentPage: 1, perPage: 20, lastPage: 1 },
  }
  const dto = await SearchProjectsDto.from({
    filters: { name: '  a%b_c  ', isActive: 'false' },
    sort: { key: 'name', direction: 'desc' },
  })
  assert.deepEqual(dto.filters, { name: 'a%b_c', isActive: false })
  let calls = 0
  const repository = new (class extends ProjectSearchRepository {
    override async findProjects(
      input: SearchProjectsDto
    ): Promise<SearchResultDto<ProjectSummaryDto>> {
      calls += 1
      assert.strictEqual(input, dto)
      return page
    }
  })()
  const action = new SearchProjectsAction(repository)

  assert.strictEqual(await action.execute(dto), page)
  const unpaginated = await SearchProjectsDto.from({ paginate: false })
  try {
    await action.execute(unpaginated)
    assert.fail('Expected unpaginated search to be rejected')
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error
    assert.equal(error.status, 422)
    assert.deepEqual(error.messages, [
      {
        field: 'paginate',
        rule: 'paginationRequired',
        message: 'Project search requires pagination.',
      },
    ])
  }
  assert.equal(calls, 1)
})

test('rejects sorting or filtering by configuration fields', async ({ assert }) => {
  await assert.rejects(
    () => SearchProjectsDto.from({ sort: { key: 'provider', direction: 'asc' } }),
    ValidationError
  )
  await assert.rejects(
    () => SearchProjectsDto.from({ filters: { provider: 'GEMINI' } }),
    ValidationError
  )
  await assert.rejects(
    () => SearchProjectsDto.from({ filters: { model: 'fixture-model' } }),
    ValidationError
  )
})

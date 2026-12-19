import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { DatabaseQueryBuilderContract } from '@adonisjs/lucid/types/querybuilder'
import vine from '@vinejs/vine'
import { Build } from '../../../src/shared/application/dtos/build.js'
import type { DtoOf } from '../../../src/shared/application/dtos/dto_of.js'
import type { SearchResultDto } from '../../../src/shared/application/dtos/search_result.dto.js'
import { SearchRepository } from '../../../src/shared/infrastructure/repositories/search.repository.js'

const identity: unique symbol = Symbol()
const FixtureSearchDto = Build.searchDto({
  identity,
  validator: { name: vine.string().optional(), isActive: vine.boolean().optional() },
  sorts: ['id', 'name'],
  messages: {},
})
type FixtureSearchDto = DtoOf<typeof FixtureSearchDto>
type FixtureResult = Readonly<{ id: number; name: string }>
type FixtureRow = FixtureResult & { tenant_id: number; is_active: boolean }
type FixtureQuery = DatabaseQueryBuilderContract<FixtureRow>
type FixtureSort = NonNullable<FixtureSearchDto['sort']>

class FixtureSearchRepository extends SearchRepository<
  FixtureRow,
  FixtureResult,
  Required<FixtureSearchDto['filters']>,
  FixtureSort['key'],
  number
> {
  constructor(private trx: TransactionClientContract) {
    super()
  }

  list(
    dto: FixtureSearchDto,
    tenantId: number,
    allowUnpaginated = false
  ): Promise<SearchResultDto<FixtureResult>> {
    return this.search(dto, tenantId, allowUnpaginated)
  }

  protected newSearchQuery(tenantId: number): FixtureQuery {
    return this.trx
      .query<FixtureRow>()
      .from('search_repository_fixture')
      .where('tenant_id', tenantId)
  }

  protected filters() {
    return {
      name(query: FixtureQuery, value: string): void {
        query.where('name', value).orWhere('name', 'alternative')
      },
      isActive(query: FixtureQuery, value: boolean): void {
        query.where('is_active', value)
      },
    }
  }

  protected sorts() {
    return {
      id(query: FixtureQuery, direction: FixtureSort['direction']): void {
        query.orderBy('id', direction)
      },
      name(query: FixtureQuery, direction: FixtureSort['direction']): void {
        query.orderBy('name', direction)
      },
    }
  }

  protected defaultSort(): FixtureSort {
    return { key: 'name', direction: 'asc' }
  }

  protected stableSort(): FixtureSort {
    return { key: 'id', direction: 'asc' }
  }

  protected mapRow({ id, name }: FixtureRow): FixtureResult {
    return { id, name }
  }

  protected maxUnpaginatedResults(): number {
    return 3
  }
}

test('isolates grouped filters and orders tied results without truncating unpaginated searches', async ({
  assert,
}) => {
  await db.transaction(async (trx) => {
    await trx.rawQuery(`
      CREATE TEMPORARY TABLE search_repository_fixture (
        id integer PRIMARY KEY,
        tenant_id integer NOT NULL,
        name text NOT NULL,
        is_active boolean NOT NULL
      ) ON COMMIT DROP
    `)
    await trx.table('search_repository_fixture').multiInsert([
      { id: 2, tenant_id: 1, name: 'same', is_active: false },
      { id: 1, tenant_id: 1, name: 'same', is_active: false },
      { id: 3, tenant_id: 2, name: 'alternative', is_active: false },
      { id: 4, tenant_id: 1, name: 'same', is_active: true },
      { id: 5, tenant_id: 1, name: 'alternative', is_active: false },
    ])

    const repository = new FixtureSearchRepository(trx)
    const filters = { name: 'same', isActive: false }
    const sort = { key: 'name', direction: 'desc' }
    const first = await FixtureSearchDto.from({ filters, sort, perPage: 1 })
    const second = await FixtureSearchDto.from({ filters, sort, perPage: 1, page: 2 })

    assert.deepEqual(await repository.list(first, 1), {
      data: [{ id: 1, name: 'same' }],
      metadata: { total: 3, currentPage: 1, perPage: 1, lastPage: 3 },
    })
    assert.deepEqual((await repository.list(second, 1)).data, [{ id: 2, name: 'same' }])

    const bounded = await FixtureSearchDto.from({ filters, sort, paginate: false })
    assert.deepEqual(await repository.list(bounded, 1, true), {
      data: [
        { id: 1, name: 'same' },
        { id: 2, name: 'same' },
        { id: 5, name: 'alternative' },
      ],
      metadata: null,
    })

    const overflowing = await FixtureSearchDto.from({ paginate: false })
    await assert.rejects(() => repository.list(overflowing, 1, true), /exceeds the limit/)
  })
})

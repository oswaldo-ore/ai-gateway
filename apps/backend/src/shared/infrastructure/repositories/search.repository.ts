import type { DatabaseQueryBuilderContract } from '@adonisjs/lucid/types/querybuilder'
import type { SearchResultDto } from '../../application/dtos/search_result.dto.js'

type SortDirection = 'asc' | 'desc'
type SearchSort<Key extends string> = Readonly<{ key: Key; direction: SortDirection }>
type Criteria<Filters extends object> = { [Key in keyof Filters]?: Filters[Key] }
type FilterRegistry<Row, Filters extends object> = {
  [Key in keyof Filters]-?: (query: DatabaseQueryBuilderContract<Row>, value: Filters[Key]) => void
}
type SortRegistry<Row, Key extends string> = {
  [SortKey in Key]: (query: DatabaseQueryBuilderContract<Row>, direction: SortDirection) => void
}
type SearchInput<Filters extends object, Key extends string> = Readonly<{
  filters: Criteria<Filters>
  sort?: SearchSort<Key>
  paginate: boolean
  page: number
  perPage: number
}>

export abstract class SearchRepository<
  Row,
  Result,
  Filters extends object,
  SortKey extends string,
  Scope,
> {
  // The concrete query must apply the trusted scope before returning.
  protected abstract newSearchQuery(scope: Scope): DatabaseQueryBuilderContract<Row>
  protected abstract filters(): FilterRegistry<Row, Filters>
  protected abstract sorts(): SortRegistry<Row, SortKey>
  protected abstract defaultSort(): SearchSort<SortKey>
  protected abstract stableSort(): SearchSort<SortKey>
  protected abstract mapRow(row: Row): Result

  protected maxUnpaginatedResults(): number {
    return 500
  }

  protected async search(
    input: SearchInput<Filters, SortKey>,
    scope: Scope,
    allowUnpaginated = false
  ): Promise<SearchResultDto<Result>> {
    if (!input.paginate && !allowUnpaginated) throw new Error('Unpaginated search is not allowed.')

    const query = this.newSearchQuery(scope)
    this.applyFilters(query, input.filters)
    this.applySorts(query, input.sort)

    if (input.paginate) {
      const page = await query.paginate(input.page, input.perPage)
      const { total, currentPage, perPage, lastPage } = page
      return {
        data: page.all().map((row) => this.mapRow(row)),
        metadata: { total, currentPage, perPage, lastPage },
      }
    }

    const limit = this.maxUnpaginatedResults()
    if (!Number.isSafeInteger(limit) || limit < 1 || limit >= Number.MAX_SAFE_INTEGER) {
      throw new Error('Invalid unpaginated search limit.')
    }
    const rows = await query.limit(limit + 1)
    if (rows.length > limit) {
      throw new Error(`Unpaginated search exceeds the limit of ${limit} results.`)
    }
    return { data: rows.map((row) => this.mapRow(row)), metadata: null }
  }

  private applyFilters(
    query: DatabaseQueryBuilderContract<Row>,
    criteria: Criteria<Filters>
  ): void {
    const registry = this.filters()
    for (const key in criteria) {
      if (!Object.hasOwn(criteria, key)) continue
      if (!Object.hasOwn(registry, key)) throw new Error(`Unregistered search filter: ${key}`)
      const value = criteria[key]
      if (value !== undefined) query.where((group) => registry[key](group, value))
    }
  }

  private applySorts(
    query: DatabaseQueryBuilderContract<Row>,
    explicit?: SearchSort<SortKey>
  ): void {
    const registry = this.sorts()
    const defaultSort = this.defaultSort()
    const stableSort = this.stableSort()
    for (const sort of [defaultSort, stableSort, ...(explicit ? [explicit] : [])]) {
      if (!Object.hasOwn(registry, sort.key)) {
        throw new Error(`Unregistered search sort: ${sort.key}`)
      }
      if (sort.direction !== 'asc' && sort.direction !== 'desc') {
        throw new Error(`Invalid search sort direction: ${sort.direction}`)
      }
    }

    const primary = explicit ?? defaultSort
    registry[primary.key](query, primary.direction)
    if (stableSort.key !== primary.key) registry[stableSort.key](query, stableSort.direction)
  }
}

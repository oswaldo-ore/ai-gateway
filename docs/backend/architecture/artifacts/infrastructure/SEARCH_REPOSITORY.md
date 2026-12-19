# SEARCH REPOSITORY

## Quick Contract
- Responsibility: filtered reads, registered sorting, optional pagination and bounded lists using Lucid.
- Location: `apps/backend/src/modules/{module}/infrastructure/repositories`.
- Shared abstract class: `src/shared/infrastructure/repositories/search.repository.ts`.
- Naming: `project_search.repository.ts` / `ProjectSearchRepository`.
- Reference pattern: Dios Vivo BaseSearchRepository, adapted to TypeScript; no PHP reflection or CRUD base inheritance.
- Testing: verify persisted search behavior through the consuming search Feature; see [Testing Strategy](../../TESTING_STRATEGY.md#search-coverage).

## Naming Convention
Use `search_projects.action.ts`, `search_projects.dto.ts`, and `project_search.repository.ts`. Methods: filterByName, sortByName, newSearchQuery, filters, sorts, defaultSort, stableSort, search, maxUnpaginatedResults. One method per filter or sort.

## Input DTO
Proposed declaration (not compiled):

```ts
const identity = Symbol('SearchProjectsDto')

export const SearchProjectsDto = Build.searchDto({
  identity,
  validator: {
    name: vine.string().trim().optional(),
    isActive: vine.boolean().optional(),
  },
  sorts: ['id', 'name'],
  messages: {},
})
export type SearchProjectsDto = DtoOf<typeof SearchProjectsDto>
```

Build.searchDto reuses Build.dto validation and adds common fields: filters (nested resource-specific criteria), paginate (default true), page (default 1, positive integer), perPage (default 20, integer 1–100), sort (allowed keys and asc/desc). Normalize query-string input through the schema. Reject invalid criteria; do not silently coerce invalid values. Reject reserved field collisions. The use case controls whether unpaginated mode is authorized. Trusted project identity is separate from caller-controlled filters. No duplicate validation in Actions.

## Shared abstract SearchRepository
- newSearchQuery(): concrete Lucid query with necessary joins/projections.
- filters(): typed registry mapping allowed keys to bound handlers, not string method names.
- sorts(): typed registry mapping allowed sort keys to bound handlers.
- defaultSort(): resource default when no explicit sort is requested.
- stableSort(): required unique tie-breaker, appended without duplicating explicit keys.
- search(): shared orchestration; concrete public repository method delegates to it.
- maxUnpaginatedResults(): default 500; override only for justified resource needs.

Apply trusted scope before user criteria. Group each filter predicate so OR conditions cannot escape scope. Preserve false and zero; skip absent values according to schema. Check registered keys and directions, including defaults and stable keys; fail closed on mismatches. Never interpolate caller-controlled SQL identifiers. Use parameterized Lucid queries. Apply deterministic ordering. Use native paginate(page, perPage) for paginated mode. For unpaginated mode fetch limit + 1, reject overflow with a meaningful error rather than truncate. Chunked search is deferred until a real use case needs it.

## Concrete repository example
Illustrative only; ProjectQuery and SortDirection denote typed Lucid query and direction contracts to verify during implementation.

```ts
protected filters() {
  return {
    name: this.filterByName.bind(this),
    isActive: this.filterByIsActive.bind(this),
  }
}

protected sorts() {
  return {
    id: this.sortById.bind(this),
    name: this.sortByName.bind(this),
  }
}

protected defaultSort() {
  return { name: 'asc' } as const
}

protected stableSort() {
  return { id: 'asc' } as const
}

protected filterByName(query: ProjectQuery, value: string): void {
  query.whereILike('name', `%${value}%`)
}

protected sortById(query: ProjectQuery, direction: SortDirection): void {
  query.orderBy('id', direction)
}
```

Concrete repository owns query construction, registered handlers and explicit row mapping. Shared base owns execution, not resource-specific business logic. Scope is mandatory for tenant-owned resources; global resources still require authorization at the use-case boundary.

## Output and public methods
Repository methods return neutral typed results, never Lucid builders, models or paginator instances. Proposed shared `search_result.dto.ts`:

```ts
export type SearchResultDto<T> = Readonly<{
  data: readonly T[]
  metadata: Readonly<{
    total: number
    currentPage: number
    perPage: number
    lastPage: number
  }> | null
}>
```

Metadata is null for unpaginated results. Concrete public search method takes the validated search DTO and trusted scope where required. Action injects the concrete search repository and delegates to that method; Controller uses native request.qs() and DTO.from(); presentation owns HTTP serialization. Keep ordinary write/identity lookup repository separate.

## Compatibility gate
Before feature adoption, verify Build.searchDto inference and common defaults using locked VineJS/TypeScript, typed heterogeneous handler dispatch without unsafe casts, Lucid query and paginator APIs, grouped filter scope, stable sorting and bounded overflow against isolated PostgreSQL. Verify HTTP query serialization and error handling. Run typecheck and focused Unit/Feature tests. This is approved target design, not implemented or tested code. Do not introduce empty directories, speculative chunking or generic CRUD abstractions.

For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.

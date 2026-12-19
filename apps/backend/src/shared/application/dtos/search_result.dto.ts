export type SearchResultDto<Row> = Readonly<{
  data: readonly Row[]
  metadata: Readonly<{
    total: number
    currentPage: number
    perPage: number
    lastPage: number
  }> | null
}>

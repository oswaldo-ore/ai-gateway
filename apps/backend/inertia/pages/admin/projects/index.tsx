import { Form, Link } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'
import type { ProjectSummaryDto } from '../../../../src/modules/projects/application/dtos/project_summary.dto.js'
import type { SearchResultDto } from '../../../../src/shared/application/dtos/search_result.dto.js'
import { ProjectTable } from '../../../components/projects/project-table.js'
import { Button } from '../../../components/ui/button.js'
import { Input } from '../../../components/ui/input.js'
import { AuthenticatedLayout } from '../../../layouts/authenticated-layout.js'

type ProjectSearch = {
  name?: string
  isActive?: boolean
  perPage: number
  sort?: { key: 'id' | 'name'; direction: 'asc' | 'desc' }
}

export default function ProjectsIndex({
  administratorName,
  configuration,
  tokens,
  result,
  search,
}: {
  administratorName: string | null
  configuration: boolean
  tokens: boolean
  result: { data: ProjectSummaryDto[]; metadata: SearchResultDto<ProjectSummaryDto>['metadata'] }
  search: ProjectSearch
}) {
  const { errors } = usePage<{ errors: { _form?: string } }>().props
  const title = tokens ? 'Integration Tokens' : configuration ? 'Agent Configuration' : 'Projects'
  const path = tokens
    ? '/admin/integration-tokens'
    : configuration
      ? '/admin/agent-configuration'
      : '/admin/projects'
  const selectClass = 'w-full rounded-md border border-border bg-background px-3 py-2 text-sm'

  function pageUrl(page: number) {
    const query = new URLSearchParams({ page: String(page), perPage: String(search.perPage) })
    if (search.name) query.set('name', search.name)
    if (search.isActive !== undefined) query.set('status', String(search.isActive))
    if (search.sort) {
      query.set('sort', search.sort.key)
      query.set('direction', search.sort.direction)
    }
    return `${path}?${query}`
  }

  return (
    <AuthenticatedLayout name={administratorName} title={title}>
      <Head title={title} />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {!configuration && !tokens && (
            <Link
              href="/admin/projects/create"
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Create project
            </Link>
          )}
        </div>
        {configuration && (
          <p className="text-sm text-muted-foreground">
            Select a project to edit its agent configuration.
          </p>
        )}
        {tokens && (
          <p className="text-sm text-muted-foreground">
            Select a project to manage its integration credential.
          </p>
        )}
        {errors._form && <p role="alert">{errors._form}</p>}
        <Form action={path} method="get" className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm">
            Name
            <Input name="name" defaultValue={search.name ?? ''} />
          </label>
          <label className="grid gap-1 text-sm">
            Status
            <select
              className={selectClass}
              name="status"
              defaultValue={search.isActive === undefined ? '' : String(search.isActive)}
            >
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Sort by
            <select className={selectClass} name="sort" defaultValue={search.sort?.key ?? 'name'}>
              <option value="id">ID</option>
              <option value="name">Name</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Direction
            <select
              className={selectClass}
              name="direction"
              defaultValue={search.sort?.direction ?? 'asc'}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
          <input type="hidden" name="perPage" value={search.perPage} />
          <Button type="submit" className="px-4 py-2">
            Apply
          </Button>
          <Link href={path} className="py-2 text-sm underline">
            Clear filters
          </Link>
        </Form>
        <ProjectTable projects={result.data} configuration={configuration} tokens={tokens} />
        {result.metadata && (
          <nav
            aria-label="Projects pagination"
            className="flex flex-wrap items-center gap-4 text-sm"
          >
            <span>
              Page {result.metadata.currentPage} of {Math.max(1, result.metadata.lastPage)} ·{' '}
              {result.metadata.total} projects
            </span>
            {result.metadata.currentPage > 1 && (
              <Link
                className="underline"
                href={pageUrl(
                  Math.min(result.metadata.currentPage - 1, Math.max(1, result.metadata.lastPage))
                )}
              >
                Previous
              </Link>
            )}
            {result.metadata.currentPage < result.metadata.lastPage && (
              <Link className="underline" href={pageUrl(result.metadata.currentPage + 1)}>
                Next
              </Link>
            )}
          </nav>
        )}
      </div>
    </AuthenticatedLayout>
  )
}

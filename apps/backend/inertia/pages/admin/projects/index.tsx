import * as Dialog from '@radix-ui/react-dialog'
import { Form, Head, Link, router, useForm, usePage } from '@inertiajs/react'
import type { ProjectDto } from '../../../../src/modules/projects/application/dtos/project.dto.js'
import type { ProjectSummaryDto } from '../../../../src/modules/projects/application/dtos/project_summary.dto.js'
import type { SearchResultDto } from '../../../../src/shared/application/dtos/search_result.dto.js'
import type { ProjectTokenStatusDto } from '../../../../src/modules/projects/application/dtos/project_token_status.dto.js'
import { ProjectTable } from '../../../components/projects/project-table.js'
import { ProjectForm, type ProjectFields } from '../../../components/projects/project-form.js'
import { ProjectCredential } from '../../../components/projects/project-credential.js'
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
  result,
  search,
  createOpen = false,
  project,
  token,
}: {
  administratorName: string | null
  result: { data: ProjectSummaryDto[]; metadata: SearchResultDto<ProjectSummaryDto>['metadata'] }
  search: ProjectSearch
  createOpen?: boolean
  project?: ProjectDto
  token?: ProjectTokenStatusDto
}) {
  const {
    url,
    props: { csrfToken, errors },
  } = usePage<{ csrfToken: string; errors: Record<string, string> }>()
  const title = 'Projects'
  const path = '/admin/projects'
  const isOpen = createOpen || Boolean(project)
  const currentUrl = new URL(url, window.location.origin)
  const view = currentUrl.searchParams.get('view')
  currentUrl.searchParams.delete('view')
  const query = currentUrl.search
  const showCredential = Boolean(project && token && view === 'credential')
  const showDetails = Boolean(project && view === 'details')
  const close = () => router.get(`${path}${query}`, {}, { replace: true })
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
          {!isOpen && (
            <Link
              href={`${path}/create${query}`}
              replace
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Create project
            </Link>
          )}
        </div>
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
        <ProjectTable projects={result.data} searchQuery={query} />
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
      <Dialog.Root
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
          <Dialog.Content className="fixed inset-4 z-50 mx-auto flex max-h-[calc(100dvh-2rem)] max-w-2xl flex-col rounded-lg border border-border bg-background shadow-xl sm:inset-y-8">
            <div className="flex items-center justify-between border-b border-border p-5">
              <Dialog.Title className="text-xl font-semibold">
                {showCredential
                  ? 'Project credential'
                  : project
                    ? showDetails
                      ? project.name
                      : `Edit ${project.name}`
                    : 'Create project'}
              </Dialog.Title>
              <Button type="button" onClick={close} aria-label="Close dialog" className="px-3 py-2">
                Close
              </Button>
            </div>
            <div className="overflow-y-auto p-5">
              {errors._form && <p role="alert">{errors._form}</p>}
              <Dialog.Description className="sr-only">
                {showCredential
                  ? `Manage the credential for ${project?.name}.`
                  : 'Project and agent configuration.'}
              </Dialog.Description>
              {showCredential && token ? (
                <ProjectCredential
                  key={`${token.projectId}-${token.hasToken}`}
                  token={token}
                  searchQuery={query}
                />
              ) : showDetails && project ? (
                <dl className="space-y-4 text-sm">
                  {[
                    ['ID', project.id],
                    ['Name', project.name],
                    ['Active', project.isActive ? 'Yes' : 'No'],
                    ['Agent name', project.config.agentName],
                    ['Model', project.config.model],
                    ['System prompt', project.config.systemPrompt],
                    ['MCP endpoint', project.mcpEndpoint ?? 'Not configured'],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="font-medium">{label}</dt>
                      <dd className="whitespace-pre-wrap break-words">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <ProjectEditor
                  key={project?.id ?? 'create'}
                  project={project}
                  csrfToken={csrfToken}
                  onClose={close}
                />
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </AuthenticatedLayout>
  )
}

function ProjectEditor({
  project,
  csrfToken,
  onClose,
}: {
  project?: ProjectDto
  csrfToken: string
  onClose: () => void
}) {
  const initial: ProjectFields = project
    ? {
        name: project.name,
        isActive: project.isActive,
        agentName: project.config.agentName,
        systemPrompt: project.config.systemPrompt,
        model: project.config.model,
        mcpEndpoint: project.mcpEndpoint ?? '',
      }
    : { name: '', isActive: true, agentName: '', systemPrompt: '', model: '', mcpEndpoint: '' }
  const form = useForm<ProjectFields & { _csrf: string }>({ ...initial, _csrf: csrfToken })

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (project) {
          form.patch(`/admin/projects/${project.id}`, {
            preserveState: 'errors',
            onSuccess: onClose,
          })
        } else {
          form.post('/admin/projects', {
            headers: { Prefer: 'return=representation' },
            preserveState: 'errors',
          })
        }
      }}
    >
      <ProjectForm
        values={form.data}
        errors={form.errors}
        onChange={form.setData}
        editing={Boolean(project)}
      />
      <div className="flex gap-3">
        <Button type="submit" disabled={form.processing} className="px-4 py-2">
          {form.processing ? 'Saving…' : project ? 'Save project' : 'Create project'}
        </Button>
        <Button type="button" onClick={onClose} className="px-4 py-2">
          Cancel
        </Button>
      </div>
    </form>
  )
}

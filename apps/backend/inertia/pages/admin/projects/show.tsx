import { Link } from '@adonisjs/inertia/react'
import { Head, useForm, usePage } from '@inertiajs/react'
import type { ProjectDto } from '../../../../src/modules/projects/application/dtos/project.dto.js'
import { ProjectForm } from '../../../components/projects/project-form.js'
import { Button } from '../../../components/ui/button.js'
import { Input } from '../../../components/ui/input.js'
import { AuthenticatedLayout } from '../../../layouts/authenticated-layout.js'

export default function ShowProject({
  administratorName,
  project,
}: {
  administratorName: string | null
  project: ProjectDto
}) {
  const { csrfToken, errors } = usePage<{ csrfToken: string; errors: { _form?: string } }>().props
  const path = `/admin/projects/${project.id}`
  const details = useForm({ _csrf: csrfToken, name: project.name, isActive: project.isActive })
  const config = useForm({
    _csrf: csrfToken,
    agentName: project.config.agentName,
    systemPrompt: project.config.systemPrompt,
    model: project.config.model,
  })

  return (
    <AuthenticatedLayout name={administratorName} title="Project details">
      <Head title={project.name} />
      <Link href="/admin/projects" className="text-sm underline">
        Back to projects
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">{project.name}</h1>
      {errors._form && <p role="alert">{errors._form}</p>}
      <div className="mt-4 max-w-2xl space-y-6">
        <form
          className="space-y-4 rounded-lg border border-border p-5"
          onSubmit={(event) => {
            event.preventDefault()
            details.patch(path, { preserveState: 'errors' })
          }}
        >
          <h2 className="text-lg font-semibold">Project settings</h2>
          <label className="block space-y-1 text-sm font-medium">
            <span>Project name</span>
            <Input
              name="name"
              required
              value={details.data.name}
              aria-invalid={Boolean(details.errors.name)}
              aria-describedby={details.errors.name ? 'project-name-error' : undefined}
              onChange={(event) => details.setData('name', event.target.value)}
            />
            {details.errors.name && (
              <span id="project-name-error" role="alert">
                {details.errors.name}
              </span>
            )}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="isActive"
              type="checkbox"
              checked={details.data.isActive}
              onChange={(event) => details.setData('isActive', event.target.checked)}
            />
            Active project
          </label>
          {details.errors.isActive && <p role="alert">{details.errors.isActive}</p>}
          <Button type="submit" className="px-4 py-2" disabled={details.processing}>
            Save project
          </Button>
        </form>
        <form
          id="agent-configuration"
          className="scroll-mt-20 space-y-4 rounded-lg border border-border p-5"
          onSubmit={(event) => {
            event.preventDefault()
            config.put(`${path}/config`, { preserveState: 'errors' })
          }}
        >
          <div>
            <h2 className="text-lg font-semibold">Agent Configuration</h2>
            <p className="text-sm text-muted-foreground">Revision {project.config.revision}</p>
          </div>
          <ProjectForm values={config.data} errors={config.errors} onChange={config.setData} />
          <Button type="submit" className="px-4 py-2" disabled={config.processing}>
            Save configuration
          </Button>
        </form>
      </div>
    </AuthenticatedLayout>
  )
}

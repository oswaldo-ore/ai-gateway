import { Link } from '@adonisjs/inertia/react'
import { Head, useForm, usePage } from '@inertiajs/react'
import { ProjectForm } from '../../../components/projects/project-form.js'
import { Button } from '../../../components/ui/button.js'
import { Input } from '../../../components/ui/input.js'
import { AuthenticatedLayout } from '../../../layouts/authenticated-layout.js'

export default function CreateProject({ administratorName }: { administratorName: string | null }) {
  const { csrfToken, errors } = usePage<{ csrfToken: string; errors: { _form?: string } }>().props
  const form = useForm({ _csrf: csrfToken, name: '', agentName: '', systemPrompt: '', model: '' })

  return (
    <AuthenticatedLayout name={administratorName} title="Create project">
      <Head title="Create project" />
      <Link href="/admin/projects" className="text-sm underline">
        Back to projects
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Create project</h1>
      <form
        className="mt-4 max-w-2xl space-y-4 rounded-lg border border-border p-5"
        onSubmit={(event) => {
          event.preventDefault()
          form.post('/admin/projects', {
            headers: { Prefer: 'return=representation' },
            preserveState: 'errors',
          })
        }}
      >
        {errors._form && <p role="alert">{errors._form}</p>}
        <label className="block space-y-1 text-sm font-medium">
          <span>Project name</span>
          <Input
            name="name"
            required
            value={form.data.name}
            aria-invalid={Boolean(form.errors.name)}
            aria-describedby={form.errors.name ? 'project-name-error' : undefined}
            onChange={(event) => form.setData('name', event.target.value)}
          />
          {form.errors.name && (
            <span id="project-name-error" role="alert">
              {form.errors.name}
            </span>
          )}
        </label>
        <ProjectForm values={form.data} errors={form.errors} onChange={form.setData} />
        <Button type="submit" className="px-4 py-2" disabled={form.processing}>
          {form.processing ? 'Creating…' : 'Create project'}
        </Button>
      </form>
    </AuthenticatedLayout>
  )
}

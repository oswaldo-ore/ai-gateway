import { Link } from '@adonisjs/inertia/react'
import type { ProjectSummaryDto } from '../../../src/modules/projects/application/dtos/project_summary.dto.js'

export function ProjectTable({
  projects,
  configuration,
  tokens,
}: {
  projects: readonly ProjectSummaryDto[]
  configuration: boolean
  tokens: boolean
}) {
  if (projects.length === 0) {
    return <p className="rounded-lg border border-border p-4 text-sm">No matching projects.</p>
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-64 text-start text-sm">
        <caption className="sr-only">Projects matching the current filters</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              Project
            </th>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id} className="border-t border-border">
              <th scope="row" className="px-4 py-3 text-start font-medium">
                <Link
                  href={
                    tokens
                      ? `/admin/integration-tokens/${project.id}`
                      : `/admin/projects/${project.id}${configuration ? '#agent-configuration' : ''}`
                  }
                  className="focus-visible:outline-2 focus-visible:outline-ring hover:underline"
                >
                  {project.name}
                </Link>
              </th>
              <td className="px-4 py-3">{project.isActive ? 'Active' : 'Inactive'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

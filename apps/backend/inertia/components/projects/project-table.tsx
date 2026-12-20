import { Link } from '@inertiajs/react'
import { Ellipsis } from 'lucide-react'
import type { ProjectSummaryDto } from '../../../src/modules/projects/application/dtos/project_summary.dto.js'
import { Button } from '../ui/button.js'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu.js'

export function ProjectTable({
  projects,
  searchQuery,
}: {
  projects: readonly ProjectSummaryDto[]
  searchQuery: string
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
              ID
            </th>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              Name
            </th>
            <th scope="col" className="px-4 py-3 text-start font-medium">
              Active
            </th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id} className="border-t border-border">
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{project.id}</td>
              <th scope="row" className="px-4 py-3 text-start font-medium">
                {project.name}
              </th>
              <td className="px-4 py-3">{project.isActive ? 'Active' : 'Inactive'}</td>
              <td className="w-px px-4 py-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="size-8" aria-label={`Actions for ${project.name}`}>
                      <Ellipsis aria-hidden="true" className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link
                        href={`/admin/projects/${project.id}${searchQuery}`}
                        data={{ view: 'details' }}
                      >
                        View
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/admin/projects/${project.id}${searchQuery}`}>Edit</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href={`/admin/projects/${project.id}${searchQuery}`}
                        data={{ view: 'credential' }}
                      >
                        Credentials
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

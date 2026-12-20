import { useForm, usePage } from '@inertiajs/react'
import type { ProjectTokenStatusDto } from '../../../src/modules/projects/application/dtos/project_token_status.dto.js'
import { Button } from '../ui/button.js'

export function ProjectCredential({
  token,
  searchQuery,
}: {
  token: ProjectTokenStatusDto
  searchQuery: string
}) {
  const { csrfToken, errors } = usePage<{
    csrfToken: string
    errors: Record<string, string>
  }>().props
  const path = `/admin/projects/${token.projectId}/credential${searchQuery}`
  const issue = useForm({ _csrf: csrfToken, mode: token.hasToken ? 'rotate' : 'issue' })
  const revoke = useForm({ _csrf: csrfToken })
  const pending = issue.processing || revoke.processing

  return (
    <div className="space-y-4">
      <p>{token.hasToken ? 'A credential is issued.' : 'No credential is issued.'}</p>
      {!token.isActive && (
        <p className="text-sm text-muted-foreground">
          This project is inactive and cannot authenticate requests.
        </p>
      )}
      {token.hasToken && (
        <p className="text-sm text-muted-foreground">
          The token is available only when issued. Rotating or revoking it immediately invalidates
          the previous token.
        </p>
      )}
      {errors.mode && <p role="alert">{errors.mode}</p>}
      <div className="flex flex-wrap gap-3">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            issue.post(path, { preserveState: 'errors' })
          }}
        >
          <Button type="submit" disabled={pending} className="px-4 py-2">
            {token.hasToken ? 'Rotate credential' : 'Issue credential'}
          </Button>
        </form>
        {token.hasToken && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              revoke.delete(path, { preserveState: 'errors' })
            }}
          >
            <Button type="submit" disabled={pending} className="px-4 py-2">
              Revoke credential
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

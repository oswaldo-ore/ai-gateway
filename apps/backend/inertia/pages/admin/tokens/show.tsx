import { Link } from '@adonisjs/inertia/react'
import { Head, useForm, usePage } from '@inertiajs/react'
import { Button } from '../../../components/ui/button.js'
import { AuthenticatedLayout } from '../../../layouts/authenticated-layout.js'

export default function ShowIntegrationToken({
  administratorName,
  token,
}: {
  administratorName: string | null
  token: { projectId: string; name: string; isActive: boolean; hasToken: boolean }
}) {
  const { csrfToken } = usePage<{ csrfToken: string }>().props
  const path = `/admin/integration-tokens/${token.projectId}`
  const issue = useForm({ _csrf: csrfToken, mode: token.hasToken ? 'rotate' : 'issue' })
  const revoke = useForm({ _csrf: csrfToken })
  const pending = issue.processing || revoke.processing

  return (
    <AuthenticatedLayout name={administratorName} title="Integration Tokens">
      <Head title={`Integration token · ${token.name}`} />
      <Link href="/admin/integration-tokens" className="text-sm underline">
        Back to integration tokens
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">{token.name}</h1>
      <section className="mt-4 max-w-xl space-y-4 rounded-lg border border-border p-5">
        <h2 className="text-lg font-semibold">Project credential</h2>
        <p>{token.hasToken ? 'A credential is issued.' : 'No credential is issued.'}</p>
        {!token.isActive && (
          <p className="text-sm text-muted-foreground">
            This project is inactive and cannot authenticate requests.
          </p>
        )}
        {token.hasToken && (
          <p className="text-sm text-muted-foreground">
            Rotating or revoking the credential immediately invalidates the previous one.
          </p>
        )}
        {issue.errors.mode && <p role="alert">{issue.errors.mode}</p>}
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
      </section>
    </AuthenticatedLayout>
  )
}

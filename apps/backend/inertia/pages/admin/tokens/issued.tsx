import { Link } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'
import { AuthenticatedLayout } from '../../../layouts/authenticated-layout.js'

export default function IssuedIntegrationToken({
  administratorName,
  projectId,
}: {
  administratorName: string | null
  projectId: string
}) {
  const { flash } = usePage()
  const projectToken: unknown = flash.projectToken
  const path = `/admin/integration-tokens/${projectId}`

  return (
    <AuthenticatedLayout name={administratorName} title="Integration Tokens">
      <Head title="Integration credential receipt" />
      <section className="max-w-xl space-y-4 rounded-lg border border-border p-5">
        <h1 className="text-2xl font-semibold">Integration credential receipt</h1>
        {typeof projectToken === 'string' ? (
          <>
            <p>Copy this credential now. It is shown only on this receipt.</p>
            <label className="block space-y-1 text-sm font-medium">
              <span>Project token</span>
              <input
                readOnly
                spellCheck={false}
                autoComplete="off"
                value={projectToken}
                onFocus={(event) => event.target.select()}
                className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono"
              />
            </label>
          </>
        ) : (
          <p>This credential is no longer available to view.</p>
        )}
        <Link href={path} replace className="inline-block text-sm underline">
          Continue to project credentials
        </Link>
      </section>
    </AuthenticatedLayout>
  )
}

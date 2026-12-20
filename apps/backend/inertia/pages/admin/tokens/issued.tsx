import { Head, Link, usePage } from '@inertiajs/react'
import { useState } from 'react'
import { Button } from '../../../components/ui/button.js'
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
  const [copyMessage, setCopyMessage] = useState('')
  const path = `/admin/projects/${projectId}`

  async function copyToken(token: string) {
    try {
      await navigator.clipboard.writeText(token)
      setCopyMessage('Token copied.')
    } catch {
      setCopyMessage('Could not copy the token. Try again before leaving this receipt.')
    }
  }

  return (
    <AuthenticatedLayout name={administratorName} title="Projects">
      <Head title="Integration credential receipt" />
      <section className="max-w-xl space-y-4 rounded-lg border border-border p-5">
        <h1 className="text-2xl font-semibold">Integration credential receipt</h1>
        {typeof projectToken === 'string' ? (
          <>
            <p>Copy this credential now. It is shown only on this receipt.</p>
            <label className="block space-y-1 text-sm font-medium">
              <span>Project token (masked)</span>
              <input
                readOnly
                spellCheck={false}
                autoComplete="off"
                value={
                  projectToken.slice(0, Math.floor(projectToken.length / 2)) +
                  '*'.repeat(Math.ceil(projectToken.length / 2))
                }
                className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono"
              />
            </label>
            <Button className="px-4 py-2" onClick={() => void copyToken(projectToken)}>
              Copy full token
            </Button>
            <p role="status">{copyMessage}</p>
          </>
        ) : (
          <p>This credential is no longer available to view.</p>
        )}
        <Link href={path} replace className="inline-block text-sm underline">
          Continue to project
        </Link>
      </section>
    </AuthenticatedLayout>
  )
}

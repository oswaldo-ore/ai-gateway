import { Head } from '@inertiajs/react'
import { AuthenticatedLayout } from '../../layouts/authenticated-layout.js'

export default function Dashboard({ name }: { name: string | null }) {
  return (
    <AuthenticatedLayout name={name} title="Dashboard">
      <Head title="Dashboard" />
      <h1 className="text-2xl font-semibold tracking-tight">
        Welcome, {name?.trim() || 'administrator'}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">AI Gateway administration</p>
    </AuthenticatedLayout>
  )
}

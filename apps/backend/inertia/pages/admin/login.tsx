import { Form, Head, usePage } from '@inertiajs/react'
import { Input } from '../../components/ui/input.js'

export default function Login() {
  const { csrfToken } = usePage<{ csrfToken: string }>().props

  return (
    <main className="grid min-h-svh place-items-center bg-muted/40 px-4 py-8 text-foreground">
      <Head title="Administrator sign in" />
      <div className="w-full max-w-sm space-y-6">
        <p className="text-center text-lg font-semibold">AI Gateway</p>
        <section className="rounded-xl border border-border bg-background p-6 shadow-sm">
          <h1 className="text-xl font-semibold">Administrator sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your administrator credentials.
          </p>
          <Form action="/admin/login" method="post" resetOnError={['password']} className="mt-6">
            {({ errors, processing }: { errors: { email?: string }; processing: boolean }) => (
              <div className="space-y-4">
                <input type="hidden" name="_csrf" value={csrfToken} />
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>Email</span>
                  <Input
                    name="email"
                    type="email"
                    autoComplete="username"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'sign-in-error' : undefined}
                    required
                  />
                </label>
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>Password</span>
                  <Input name="password" type="password" autoComplete="current-password" required />
                </label>
                {errors.email && (
                  <p id="sign-in-error" role="alert" className="text-sm text-destructive">
                    {errors.email}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
                >
                  {processing ? 'Signing in…' : 'Sign in'}
                </button>
              </div>
            )}
          </Form>
        </section>
      </div>
    </main>
  )
}

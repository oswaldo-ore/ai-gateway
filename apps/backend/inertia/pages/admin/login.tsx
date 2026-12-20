import { Form } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'

export default function Login() {
  const { csrfToken } = usePage<{ csrfToken: string }>().props

  return (
    <main className="grid min-h-svh place-items-center bg-slate-50 px-4 py-8 text-slate-950">
      <Head title="Administrator sign in" />
      <div className="w-full max-w-sm space-y-6">
        <p className="text-center text-lg font-semibold">AI Gateway</p>
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold">Administrator sign in</h1>
          <p className="mt-1 text-sm text-slate-600">Enter your administrator credentials.</p>
          <Form<{ email: string; password: string }>
            action="/admin/login"
            method="post"
            resetOnError={['password']}
            className="mt-6"
          >
            {({ errors, processing }) => (
              <div className="space-y-4">
                <input type="hidden" name="_csrf" value={csrfToken} />
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>Email</span>
                  <input
                    className="w-full rounded-md border border-slate-300 px-3 py-2"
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
                  <input
                    className="w-full rounded-md border border-slate-300 px-3 py-2"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                </label>
                {errors.email && (
                  <p id="sign-in-error" role="alert" className="text-sm text-red-700">
                    {errors.email}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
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

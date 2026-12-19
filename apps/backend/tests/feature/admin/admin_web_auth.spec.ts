import User from '#models/user'
import type { ApiClient } from '@japa/api-client'
import { test } from '@japa/runner'

const loginPath = '/admin/login'
const password = 'Fixture-admin-browser-2026'

function browserCookies(response: Response) {
  const cookies = response.headers.getSetCookie()
  const session = cookies.find((cookie) => cookie.startsWith('adonis-session='))?.split(';')[0]
  const xsrf = cookies.find((cookie) => cookie.startsWith('XSRF-TOKEN='))?.split(';')[0]
  if (!session || !xsrf) throw new Error('Expected a browser session and XSRF cookie')

  return { session, cookieHeader: `${session}; ${xsrf}`, xsrf: xsrf.slice('XSRF-TOKEN='.length) }
}

function browser(client: ApiClient) {
  const origin = new URL(client.get(loginPath).request.url).origin
  // The Japa session plugin creates and destroys its own session for every request.
  return (path: string, options: RequestInit = {}) =>
    fetch(new URL(path, origin), {
      headers: { accept: 'text/html' },
      redirect: 'manual',
      ...options,
    })
}

function inertiaHeaders(cookie: string, xsrf?: string): Record<string, string> {
  return {
    'accept': 'text/html, application/xhtml+xml',
    'x-inertia': 'true',
    'x-inertia-version': '1',
    'content-type': 'application/json',
    cookie,
    ...(xsrf ? { 'x-xsrf-token': xsrf } : {}),
  }
}

test('renders the Edge document and the Inertia login page for unauthenticated browsers', async ({
  assert,
  client,
}) => {
  const html = await client.get(loginPath).header('accept', 'text/html')
  html.assertStatus(200)
  assert.include(html.text(), '<!DOCTYPE html>')
  assert.include(html.text(), 'id="app"')
  assert.include(html.text(), 'data-page="app"')
  assert.include(html.text(), 'admin\\/login')
  assert.notInclude(html.text(), '<form')

  const page = await client.get(loginPath).withInertia()
  page.assertStatus(200)
  page.assertInertiaComponent('admin/login')
  assert.isTrue(page.cookie('adonis-session')?.httpOnly)
  assert.equal(page.cookie('adonis-session')?.sameSite?.toLowerCase(), 'lax')
  assert.exists(page.cookie('XSRF-TOKEN'))
  assert.isFalse(page.cookie('XSRF-TOKEN')?.httpOnly ?? false)

  const dashboard = await client.get('/admin').header('accept', 'text/html').redirects(0)
  dashboard.assertStatus(302)
  dashboard.assertHeader('location', loginPath)
})

test('rejects missing CSRF and flashes only safe errors for invalid credentials or input', async ({
  assert,
  client,
}) => {
  const request = browser(client)
  const cookies = browserCookies(await request(loginPath))
  const rejected = await request(loginPath, {
    method: 'POST',
    headers: { ...inertiaHeaders(cookies.cookieHeader), referer: loginPath },
    body: JSON.stringify({ email: 'missing@example.test', password }),
  })
  assert.equal(rejected.status, 302)
  assert.equal(rejected.headers.get('location'), loginPath)

  for (const email of ['not-an-email', 'missing@example.test']) {
    const failed = await request(loginPath, {
      method: 'POST',
      headers: inertiaHeaders(cookies.cookieHeader, cookies.xsrf),
      body: JSON.stringify({ email, password }),
    })
    assert.equal(failed.status, 303)
    assert.equal(failed.headers.get('location'), loginPath)

    const flashed = await request(loginPath, { headers: inertiaHeaders(cookies.cookieHeader) })
    assert.equal(flashed.status, 200)
    const payload = await flashed.text()
    assert.deepInclude(JSON.parse(payload).props, {
      errors: { email: 'Enter a valid administrator email and password.' },
    })
    assert.notInclude(payload, password)
    assert.notInclude(payload, email)
  }
})

test('rotates the guest session on login and invalidates it on CSRF-protected logout', async ({
  assert,
  client,
}) => {
  const fullName = 'Browser Admin'
  const administrator = await User.create({
    email: 'browser-admin@example.test',
    fullName,
    password,
  })
  const apiToken = await User.accessTokens.create(administrator)
  const bearer = apiToken.value?.release()
  if (!bearer) throw new Error('Expected a synthetic API token')

  const request = browser(client)
  const bearerOnly = await request('/admin', {
    headers: { accept: 'text/html', authorization: `Bearer ${bearer}` },
  })
  assert.equal(bearerOnly.status, 302)
  assert.equal(bearerOnly.headers.get('location'), loginPath)

  const guest = browserCookies(await request(loginPath))
  const login = await request(loginPath, {
    method: 'POST',
    headers: inertiaHeaders(guest.cookieHeader, guest.xsrf),
    body: JSON.stringify({ email: '  Browser-Admin@Example.Test  ', password }),
  })
  assert.equal(login.status, 303)
  assert.equal(login.headers.get('location'), '/admin')
  const authenticated = browserCookies(login)
  assert.notEqual(authenticated.session, guest.session)

  const oldGuest = await request('/admin', {
    headers: { accept: 'text/html', cookie: guest.cookieHeader },
  })
  assert.equal(oldGuest.status, 302)
  assert.equal(oldGuest.headers.get('location'), loginPath)
  const dashboard = await request('/admin', { headers: inertiaHeaders(authenticated.cookieHeader) })
  assert.equal(dashboard.status, 200)
  assert.containSubset(await dashboard.json(), {
    component: 'admin/dashboard',
    props: { name: fullName },
  })
  const webSessionOnly = await request('/api/v1/account/profile', {
    headers: { cookie: authenticated.cookieHeader },
  })
  assert.equal(webSessionOnly.status, 401)
  const dashboardAfterRejectedLogout = await request('/admin/logout', {
    method: 'POST',
    headers: { ...inertiaHeaders(authenticated.cookieHeader), referer: '/admin' },
  })
  assert.equal(dashboardAfterRejectedLogout.status, 302)
  assert.equal(dashboardAfterRejectedLogout.headers.get('location'), '/admin')

  const logout = await request('/admin/logout', {
    method: 'POST',
    headers: inertiaHeaders(authenticated.cookieHeader, authenticated.xsrf),
  })
  assert.equal(logout.status, 303)
  assert.equal(logout.headers.get('location'), loginPath)

  const revoked = await request('/admin', {
    headers: { accept: 'text/html', cookie: authenticated.cookieHeader },
  })
  assert.equal(revoked.status, 302)
  assert.equal(revoked.headers.get('location'), loginPath)
})

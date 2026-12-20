import User from '#models/user'
import { Kernel } from '@adonisjs/core/ace'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { test } from '@japa/runner'
import { createHash } from 'node:crypto'
import { mock } from 'node:test'
import CreateProjectCommand from '../../../commands/create_project.js'

const identity = '/api/v1/integration/project'
const projects = '/admin/projects'
const loginPath = '/admin/login'
const password = 'Synthetic-integration-admin-83'

function cookies(response: Response) {
  const values = response.headers.getSetCookie()
  const session = values.find((cookie) => cookie.startsWith('adonis-session='))?.split(';')[0]
  const xsrf = values.find((cookie) => cookie.startsWith('XSRF-TOKEN='))?.split(';')[0]
  if (!session || !xsrf) throw new Error('Expected browser session and CSRF cookies')
  return { cookie: `${session}; ${xsrf}`, xsrf: xsrf.slice('XSRF-TOKEN='.length) }
}

async function administrator(client: ApiClient, email: string) {
  const user = await User.create({ email, fullName: 'Integration Administrator', password })
  const origin = new URL(client.get(loginPath).request.url).origin
  const request = (path: string, options: RequestInit) =>
    fetch(new URL(path, origin), { redirect: 'manual', ...options })
  const guest = cookies(await request(loginPath, { headers: { accept: 'text/html' } }))
  const login = await request(loginPath, {
    method: 'POST',
    headers: {
      'accept': 'text/html',
      'content-type': 'application/json',
      'cookie': guest.cookie,
      'x-xsrf-token': guest.xsrf,
    },
    body: JSON.stringify({ email, password }),
  })
  if (login.status !== 303 || login.headers.get('location') !== '/admin') {
    throw new Error('Expected valid administrator browser login')
  }
  const session = cookies(login)

  return {
    user,
    request: (
      path: string,
      method = 'GET',
      body?: Record<string, unknown>,
      options: { receipt?: boolean; csrf?: boolean; inertia?: boolean } = {}
    ) =>
      request(path, {
        method,
        headers: {
          'accept': 'text/html',
          'content-type': 'application/json',
          'cookie': session.cookie,
          'referer': new URL(path, origin).href,
          ...(options.inertia === false ? {} : { 'x-inertia': 'true', 'x-inertia-version': '1' }),
          ...(options.csrf === false ? {} : { 'x-xsrf-token': session.xsrf }),
          ...(options.receipt ? { prefer: 'return=representation' } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    identify: (secret?: string, extra = '') =>
      request(`${identity}${extra}`, {
        headers: {
          cookie: session.cookie,
          ...(secret ? { authorization: `Bearer ${secret}` } : {}),
        },
      }),
  }
}

function projectInput(name: string) {
  return {
    name,
    agentName: 'Synthetic agent',
    systemPrompt: 'Synthetic instructions',
  }
}

function isObject(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null
}

async function receipt(response: Response): Promise<{ projectId: string; secret: string }> {
  const page: unknown = await response.json()
  if (!isObject(page) || page.component !== 'admin/tokens/issued') {
    throw new Error('Expected receipt page')
  }
  if (!isObject(page.props) || typeof page.props.projectId !== 'string') {
    throw new Error('Expected receipt project identification')
  }
  if (
    !isObject(page.flash) ||
    typeof page.flash.projectToken !== 'string' ||
    !/^agt_[A-Za-z0-9_-]{43}$/.test(page.flash.projectToken)
  ) {
    throw new Error('Expected a request-scoped project credential')
  }
  if (JSON.stringify(page.props).includes(page.flash.projectToken)) {
    throw new Error('Receipt leaked the credential in regular page props')
  }

  return { projectId: page.props.projectId, secret: page.flash.projectToken }
}

test('negotiates a one-time creation receipt and keeps identity separate from admin auth', async ({
  assert,
  client,
}) => {
  const admin = await administrator(client, 'token-provision@example.test')
  const created = await admin.request(projects, 'POST', projectInput('Receipt Project'), {
    receipt: true,
  })
  assert.equal(created.status, 200)
  assert.equal(created.headers.get('preference-applied'), 'return=representation')
  assert.include(created.headers.get('cache-control') ?? '', 'no-store')
  const issued = await receipt(created)
  assert.isFalse(created.headers.getSetCookie().some((cookie) => cookie.includes(issued.secret)))

  const compatible = await admin.request(projects, 'POST', projectInput('Redirect Project'))
  assert.equal(compatible.status, 303)
  assert.isNull(compatible.headers.get('preference-applied'))
  const compatiblePath = compatible.headers.get('location') ?? ''
  assert.match(compatiblePath, /^\/admin\/projects\/[0-9a-f-]+$/)
  assert.isFalse((await compatible.text()).includes('agt_'))
  const otherId = compatiblePath.split('/').at(-1)
  if (!otherId) throw new Error('Expected redirected project identification')

  assert.equal((await admin.identify()).status, 401)
  assert.equal((await admin.identify('agt_not_a_live_token')).status, 401)
  const administratorToken = (await User.accessTokens.create(admin.user)).value?.release()
  if (!administratorToken) throw new Error('Expected admin API credential')
  assert.equal((await admin.identify(administratorToken)).status, 401)
  const independentlyAuthenticated = await client
    .get(`${identity}?projectId=${otherId}`)
    .bearerToken(issued.secret)
  independentlyAuthenticated.assertStatus(200)
  independentlyAuthenticated.assertBody({ id: issued.projectId })
  const adminApi = await client.get('/api/v1/account/profile').bearerToken(issued.secret)
  adminApi.assertStatus(401)

  const issuedProjectPath = `${projects}/${issued.projectId}`
  for (const path of [projects, issuedProjectPath, compatiblePath]) {
    const later = await admin.request(path)
    assert.equal(later.status, 200)
    const body = await later.text()
    assert.isFalse(body.includes(issued.secret))
    assert.isFalse(body.includes('projectToken'))
  }
  const refreshed = await admin.request(issuedProjectPath, 'GET', undefined, {
    inertia: false,
  })
  assert.equal(refreshed.status, 200)
  assert.include(refreshed.headers.get('content-type') ?? '', 'text/html')
  const html = await refreshed.text()
  assert.isFalse(html.includes(issued.secret))
  assert.isFalse(html.includes('projectToken'))

  const persisted = await db
    .from('project_tokens')
    .where('project_id', issued.projectId)
    .select('token_hash', 'expires_at', 'revoked_at')
  assert.lengthOf(persisted, 1)
  assert.isTrue(
    persisted[0].token_hash === createHash('sha256').update(issued.secret).digest('hex')
  )
  assert.isNull(persisted[0].expires_at)
  assert.isNull(persisted[0].revoked_at)
  assert.lengthOf(await db.from('project_tokens').where('project_id', otherId), 1)
})

test('protects and scopes token mutations, revocation, rotation and concurrent re-issuance', async ({
  assert,
  client,
}) => {
  const anonymous = await client
    .get(`${projects}/00000000-0000-4000-8000-000000000099`)
    .header('accept', 'text/html')
    .redirects(0)
  anonymous.assertStatus(302)
  anonymous.assertHeader('location', loginPath)

  const admin = await administrator(client, 'token-lifecycle@example.test')
  const first = await receipt(
    await admin.request(projects, 'POST', projectInput('Lifecycle Project'), { receipt: true })
  )
  const second = await receipt(
    await admin.request(projects, 'POST', projectInput('Unaffected Project'), { receipt: true })
  )
  const path = `${projects}/${first.projectId}/credential`
  const rejected = await admin.request(path, 'POST', { mode: 'rotate' }, { csrf: false })
  assert.equal(rejected.status, 302)
  assert.equal((await admin.identify(first.secret)).status, 200)

  const rotated = await admin.request(path, 'POST', { mode: 'rotate', projectId: second.projectId })
  assert.equal(rotated.status, 200)
  assert.include(rotated.headers.get('cache-control') ?? '', 'no-store')
  const next = await receipt(rotated)
  assert.equal(next.projectId, first.projectId)
  assert.isTrue(next.secret !== first.secret)
  assert.equal((await admin.identify(first.secret)).status, 401)
  assert.equal((await admin.identify(second.secret)).status, 200)
  assert.equal((await admin.identify(next.secret)).status, 200)

  const editorPath = `${projects}/${first.projectId}`
  assert.equal((await admin.request(editorPath, 'PATCH', { name: 'Renamed project' })).status, 303)
  assert.equal((await admin.identify(next.secret)).status, 200)

  assert.equal(
    (await admin.request(editorPath, 'PATCH', { isActive: false })).status,
    303
  )
  assert.equal((await admin.identify(next.secret)).status, 403)
  assert.equal((await admin.request(path, 'DELETE', { projectId: second.projectId })).status, 303)
  assert.equal((await admin.request(path, 'DELETE')).status, 303)
  assert.equal((await admin.identify(next.secret)).status, 401)
  assert.equal((await admin.identify(second.secret)).status, 200)
  assert.containSubset(await (await admin.request(editorPath)).json(), {
    props: { token: { projectId: first.projectId, hasToken: false } },
  })

  const outcomes = await Promise.all([
    admin.request(path, 'POST', { mode: 'issue' }),
    admin.request(path, 'POST', { mode: 'issue' }),
  ])
  assert.sameMembers(
    outcomes.map(({ status }) => status),
    [200, 303]
  )
  const winner = outcomes.find(({ status }) => status === 200)
  if (!winner) throw new Error('Expected one issuance receipt')
  await receipt(winner)
  const active = await db
    .from('project_tokens')
    .where('project_id', first.projectId)
    .whereNull('revoked_at')
  assert.lengthOf(active, 1)
})

test('the project CLI prints one credential that authenticates only the provisioned project', async ({
  assert,
  client,
}) => {
  const name = 'CLI Integration Fixture'
  const command = await new Kernel(app).create(CreateProjectCommand, [name])
  command.prompt.trap('Agent name').replyWith('Synthetic CLI agent')
  command.prompt.trap('System prompt').replyWith('Synthetic CLI instructions')

  const lines: string[] = []
  const output = mock.method(process.stdout, 'write', (chunk: string | Uint8Array) => {
    lines.push(String(chunk))
    return true
  })
  try {
    await command.exec()
  } finally {
    output.mock.restore()
  }

  command.assertExitCode(0)
  assert.lengthOf(lines, 1)
  const secret = lines[0].trim()
  assert.isTrue(/^agt_[A-Za-z0-9_-]{43}$/.test(secret))
  const project = await db.from('projects').where('name', name).select('id').first()
  if (!project) throw new Error('Expected CLI-provisioned project')
  const persistedConfig = await db
    .from('project_configs')
    .where('project_id', project.id)
    .select('provider')
    .first()
  assert.deepEqual(persistedConfig, { provider: 'GEMINI' })
  const authenticated = await client.get(identity).bearerToken(secret)
  authenticated.assertStatus(200)
  authenticated.assertBody({ id: project.id })
})

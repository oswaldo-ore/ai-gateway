import User from '#models/user'
import type { ApiClient } from '@japa/api-client'
import { test } from '@japa/runner'

const projects = '/admin/projects'
const loginPath = '/admin/login'
const password = 'Synthetic-web-projects-62'

function cookies(response: Response) {
  const headers = response.headers.getSetCookie()
  const session = headers.find((cookie) => cookie.startsWith('adonis-session='))?.split(';')[0]
  const xsrf = headers.find((cookie) => cookie.startsWith('XSRF-TOKEN='))?.split(';')[0]
  if (!session || !xsrf) throw new Error('Expected an administrator session and XSRF cookie')
  return { cookie: `${session}; ${xsrf}`, token: xsrf.slice('XSRF-TOKEN='.length) }
}

async function administrator(client: ApiClient, email: string) {
  await User.create({ email, fullName: 'Project Admin', password })
  const origin = new URL(client.get(loginPath).request.url).origin
  const fetchPage = (path: string, options: RequestInit) =>
    fetch(new URL(path, origin), { redirect: 'manual', ...options })
  const guest = cookies(await fetchPage(loginPath, { headers: { accept: 'text/html' } }))
  const login = await fetchPage(loginPath, {
    method: 'POST',
    headers: {
      'accept': 'text/html',
      'content-type': 'application/json',
      'cookie': guest.cookie,
      'x-xsrf-token': guest.token,
    },
    body: JSON.stringify({ email, password }),
  })
  if (login.status !== 303 || login.headers.get('location') !== '/admin') {
    throw new Error('Expected successful browser login')
  }
  const authenticated = cookies(login)

  return (
    path: string,
    method = 'GET',
    body?: Record<string, unknown>,
    csrf = true
  ): Promise<Response> =>
    fetchPage(path, {
      method,
      headers: {
        'accept': 'text/html',
        'content-type': 'application/json',
        'cookie': authenticated.cookie,
        'x-inertia': 'true',
        'x-inertia-version': '1',
        'referer': new URL(projects, origin).href,
        ...(csrf ? { 'x-xsrf-token': authenticated.token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
}

test('protects project screens and rejects CSRF and invalid create input without saving it', async ({
  assert,
  client,
}) => {
  const guest = await client.get(projects).header('accept', 'text/html').redirects(0)
  guest.assertStatus(302)
  guest.assertHeader('location', loginPath)

  const request = await administrator(client, 'web-projects-invalid@example.test')
  const createPage = await request(`${projects}/create`)
  assert.equal(createPage.status, 200)
  assert.containSubset(await createPage.json(), {
    component: 'admin/projects/index',
    props: { createOpen: true },
  })

  const rejected = await request(
    projects,
    'POST',
    {
      name: 'Orchard rejected',
      agentName: 'Synthetic agent',
      systemPrompt: 'Synthetic instruction',
      model: 'synthetic-model',
    },
    false
  )
  assert.equal(rejected.status, 302)

  const unsavedPrompt = 'Synthetic prompt never flashed\u0000'
  const invalid = await request(projects, 'POST', {
    name: 'Orchard rejected',
    agentName: 'Synthetic agent',
    systemPrompt: unsavedPrompt,
    model: 'synthetic-model',
  })
  assert.equal(invalid.status, 303)
  assert.equal(invalid.headers.get('location'), `${projects}/create`)
  const flashPage = await request(`${projects}/create`)
  const payload = await flashPage.text()
  assert.containSubset(JSON.parse(payload), {
    props: { errors: { systemPrompt: 'Enter a valid system prompt.' } },
  })
  assert.notInclude(payload, 'Synthetic prompt never flashed')

  const result = await request(`${projects}?name=Orchard%20rejected`)
  assert.containSubset(await result.json(), {
    props: { result: { data: [], metadata: { total: 0 } } },
  })

  const invalidSearch = await request(`${projects}?sort=systemPrompt&direction=asc`)
  assert.equal(invalidSearch.status, 303)
  assert.equal(invalidSearch.headers.get('location'), projects)
  const searchFlash = await request(projects)
  assert.containSubset(await searchFlash.json(), {
    props: { errors: { _form: 'Check the filters, sort, or page number.' } },
  })

  const nulSearch = await request(`${projects}?name=${encodeURIComponent('Orchard\0')}`)
  assert.equal(nulSearch.status, 303)
  assert.equal(nulSearch.headers.get('location'), projects)
})

test('non-Inertia CSRF rejection never flashes form fields or mutates projects', async ({
  assert,
  client,
}) => {
  const email = 'web-projects-csrf@example.test'
  const request = await administrator(client, email)
  const user = await User.findByOrFail('email', email)
  const submitted = {
    name: 'CSRF rejected browser project',
    agentName: 'Synthetic agent',
    model: 'synthetic-model',
    systemPrompt: 'Synthetic unpublished prompt',
    password: 'Synthetic unsaved password',
    token: 'Synthetic unsaved token',
  }
  const rejected = await client
    .post(projects)
    .withGuard('web')
    .loginAs(user)
    .withSession({ csrfTestMarker: 'retained' })
    .header('accept', 'text/html')
    .header('referer', `${projects}/create`)
    .json(submitted)
    .redirects(0)

  rejected.assertStatus(302)
  rejected.assertHeader('location', `${projects}/create`)
  rejected.assertSession('csrfTestMarker', 'retained')
  assert.deepEqual(rejected.flashMessages(), {})
  for (const value of Object.values(submitted)) {
    assert.notInclude(rejected.text(), value)
  }

  const external = await client
    .post(projects)
    .withGuard('web')
    .loginAs(user)
    .header('referer', 'https://example.test/admin/projects')
    .json(submitted)
    .redirects(0)
  external.assertStatus(302)
  external.assertHeader('location', '/admin')
  assert.deepEqual(external.flashMessages(), {})

  const result = await request(`${projects}?name=${encodeURIComponent(submitted.name)}`)
  assert.equal(result.status, 200)
  assert.containSubset(await result.json(), { props: { result: { metadata: { total: 0 } } } })
})

test('creates, pages, deactivates and configures distinct projects through Inertia', async ({
  assert,
  client,
}) => {
  const request = await administrator(client, 'web-projects-crud@example.test')
  const input = {
    agentName: 'Orchard Agent',
    systemPrompt: 'Synthetic configuration',
    model: 'synthetic-model',
    mcpEndpoint: 'https://mcp.example.test/server/path?tenant=fixture',
  }
  const first = await request(projects, 'POST', { ...input, name: 'Orchard Alpha 50%' })
  const second = await request(projects, 'POST', { ...input, name: 'Orchard Beta' })
  assert.equal(first.status, 303)
  assert.equal(second.status, 303)
  const alpha = first.headers.get('location') ?? ''
  const beta = second.headers.get('location') ?? ''
  assert.match(alpha, /^\/admin\/projects\/[0-9a-f-]+$/)
  assert.match(beta, /^\/admin\/projects\/[0-9a-f-]+$/)
  assert.notEqual(alpha, beta)
  const betaId = beta.split('/').at(-1)

  const page = await request(
    `${projects}?name=Orchard&sort=name&direction=desc&perPage=1&page=2&paginate=false`
  )
  assert.equal(page.status, 200)
  assert.containSubset(await page.json(), {
    component: 'admin/projects/index',
    props: {
      result: { data: [{ name: 'Orchard Alpha 50%' }], metadata: { total: 2, currentPage: 2 } },
    },
  })

  const literal = await request(`${projects}?name=${encodeURIComponent('%')}`)
  assert.equal(literal.status, 200)
  assert.containSubset(await literal.json(), {
    props: { result: { data: [{ name: 'Orchard Alpha 50%' }], metadata: { total: 1 } } },
  })

  const inactive = await request(alpha, 'PATCH', { id: betaId, isActive: false })
  assert.equal(inactive.status, 303)
  assert.equal(inactive.headers.get('location'), alpha)
  const badEndpoint = await request(alpha, 'PATCH', {
    mcpEndpoint: 'not-a-url',
    name: 'Orchard Alpha 50%',
  })
  assert.equal(badEndpoint.status, 303)
  assert.equal(badEndpoint.headers.get('location'), alpha)
  const afterRejectedEndpoint = await request(alpha)
  assert.containSubset(await afterRejectedEndpoint.json(), {
    props: {
      project: {
        mcpEndpoint: input.mcpEndpoint,
        config: { agentName: input.agentName, revision: 1 },
      },
      errors: { mcpEndpoint: 'Enter a valid MCP endpoint URL.' },
    },
  })
  const endpointOnly = await request(alpha, 'PATCH', { mcpEndpoint: null })
  assert.equal(endpointOnly.status, 303)
  const clearedEndpoint = await request(alpha)
  assert.containSubset(await clearedEndpoint.json(), {
    props: {
      project: { mcpEndpoint: null, config: { revision: 1 } },
    },
  })
  const httpEndpoint = 'http://mcp.example.test/server/path?tenant=fixture'
  const sameConfiguration = await request(alpha, 'PATCH', {
    name: 'Orchard Alpha 50%',
    mcpEndpoint: httpEndpoint,
    agentName: input.agentName,
    systemPrompt: input.systemPrompt,
    model: input.model,
  })
  assert.equal(sameConfiguration.status, 303)
  const sameConfigurationPage = await request(alpha)
  assert.containSubset(await sameConfigurationPage.json(), {
    props: {
      project: {
        mcpEndpoint: httpEndpoint,
        config: { revision: 1 },
      },
    },
  })
  const partialConfiguration = await request(alpha, 'PATCH', {
    name: 'This partial edit must not be saved',
    systemPrompt: 'Partial prompt',
  })
  assert.equal(partialConfiguration.status, 303)
  const partialConfigurationPage = await request(alpha)
  assert.containSubset(await partialConfigurationPage.json(), {
    props: {
      errors: { agentName: 'Enter a valid agent name.' },
      project: { name: 'Orchard Alpha 50%', config: { systemPrompt: input.systemPrompt } },
    },
  })
  const combined = await request(alpha, 'PATCH', {
    name: 'Orchard Alpha 50%',
    mcpEndpoint: null,
    agentName: 'Combined agent',
    systemPrompt: 'Combined instruction',
    model: 'combined-model',
  })
  assert.equal(combined.status, 303)
  const combinedPage = await request(alpha)
  assert.containSubset(await combinedPage.json(), {
    props: {
      project: {
        mcpEndpoint: null,
        config: { agentName: 'Combined agent', revision: 2 },
      },
    },
  })
  const configured = await request(alpha, 'PATCH', {
    agentName: 'Updated Alpha Agent',
    systemPrompt: input.systemPrompt,
    model: input.model,
    projectId: betaId,
  })
  assert.equal(configured.status, 303)
  assert.equal(configured.headers.get('location'), alpha)

  const active = await request(`${projects}?name=Orchard&status=true`)
  assert.equal(active.status, 200)
  assert.containSubset(await active.json(), {
    component: 'admin/projects/index',
    props: {
      result: { data: [{ name: 'Orchard Beta' }], metadata: { total: 1 } },
    },
  })

  const alphaPage = await request(`${alpha}?name=Orchard`)
  assert.containSubset(await alphaPage.json(), {
    component: 'admin/projects/index',
    props: {
      project: {
        isActive: false,
        mcpEndpoint: null,
        config: { agentName: 'Updated Alpha Agent', revision: 3 },
      },
      result: {
        data: [{ name: 'Orchard Alpha 50%' }, { name: 'Orchard Beta' }],
        metadata: { total: 2 },
      },
      search: { perPage: 20 },
    },
  })
  const betaPage = await request(beta)
  assert.containSubset(await betaPage.json(), {
    props: {
      project: {
        isActive: true,
        mcpEndpoint: input.mcpEndpoint,
        config: { agentName: input.agentName, revision: 1 },
      },
    },
  })

  const missing = `${projects}/00000000-0000-4000-8000-000000000099`
  assert.equal((await request(missing)).status, 404)
  assert.equal((await request(missing, 'PATCH', { isActive: false })).status, 404)
  assert.equal((await request(`${alpha}/config`, 'PUT', input)).status, 404)
  assert.equal((await request('/admin/agent-configuration')).status, 404)
  assert.equal((await request('/admin/integration-tokens')).status, 404)
})

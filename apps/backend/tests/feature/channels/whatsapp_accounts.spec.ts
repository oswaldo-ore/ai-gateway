import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { ProjectTokenRepository } from '../../../src/modules/projects/infrastructure/repositories/project_token.repository.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { IssueProjectTokenDto } from '../../../src/modules/projects/application/dtos/issue_project_token.dto.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import {
  EvolutionClient,
  type EvolutionTransport,
} from '../../../src/modules/channels/infrastructure/clients/evolution.client.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappConnectionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_connection_outcome.enum.js'

test('provisions and reads accounts through project-authenticated routes with tenant isolation', async ({
  assert,
  client,
}) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const tokens = new ProjectTokenRepository()
  const accountRepository = new WhatsappAccountRepository()
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `WhatsApp ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
      model: 'synthetic',
    })
  )
  const second = await createProject.execute(
    await CreateProjectDto.from({
      name: `WhatsApp other ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
      model: 'synthetic',
    })
  )
  const issued = await tokens.issue(
    await IssueProjectTokenDto.from({ projectId: project.id, mode: 'issue' })
  )
  const otherIssued = await tokens.issue(
    await IssueProjectTokenDto.from({ projectId: second.id, mode: 'issue' })
  )
  if (issued.status !== 'issued' || otherIssued.status !== 'issued')
    throw new Error('Fixture token creation failed')
  const calls: Array<{ url: URL; init: RequestInit }> = []
  let rejectCreate = false
  let requestedInstanceName = ''
  let providerConnectResponse: unknown = {
    code: 'synthetic-qr',
    base64: 'synthetic-base64',
    count: 2,
  }
  let logoutResponse: unknown = {
    status: 'SUCCESS',
    error: false,
    response: { message: 'Instance logged out' },
  }
  const transport: EvolutionTransport = async (url, init) => {
    calls.push({ url, init })
    if (rejectCreate)
      return Response.json(
        { message: 'synthetic provider secret must not escape' },
        { status: 403 }
      )
    if (url.pathname.endsWith('/instance/create')) {
      const body: unknown = JSON.parse(String(init.body))
      const instanceName =
        typeof body === 'object' && body !== null && 'instanceName' in body
          ? body.instanceName
          : undefined
      if (typeof instanceName === 'string') requestedInstanceName = instanceName
      return Response.json({ instance: { instanceName } }, { status: 201 })
    }
    if (url.pathname.endsWith(`/instance/connect/${requestedInstanceName}`))
      return Response.json(providerConnectResponse)
    if (url.pathname.endsWith(`/instance/logout/${requestedInstanceName}`))
      return Response.json(logoutResponse)
    return new Response(null, { status: 201 })
  }
  const provider = new EvolutionClient(transport, {
    apiUrl: 'https://evolution.invalid',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  })
  const container = app.container
  container.swap(WhatsappProviderContract, () => provider)
  try {
    const created = await client.post('/api/v1/whatsapp/accounts').bearerToken(issued.secret)
    created.assertStatus(201)
    const id = created.body().data.id as string
    assert.equal((await accountRepository.find(project.id, id))?.status, 'DISCONNECTED')
    assert.lengthOf(calls, 2)
    assert.equal(calls[0]?.url.pathname, '/instance/create')
    assert.match(requestedInstanceName, /^gw-[0-9a-f-]+$/)
    assert.deepEqual(JSON.parse(String(calls[0]?.init.body)), {
      instanceName: requestedInstanceName,
      integration: 'WHATSAPP-BAILEYS',
      qrcode: false,
    })
    assert.equal(calls[1]?.url.pathname, `/webhook/set/${requestedInstanceName}`)
    assert.deepEqual(JSON.parse(String(calls[1]?.init.body)).webhook.headers, {
      'x-gateway-webhook-secret': 'synthetic-webhook-secret',
    })
    const owner = await client.get(`/api/v1/whatsapp/accounts/${id}`).bearerToken(issued.secret)
    owner.assertStatus(200)
    const ownerBody = owner.body()
    if (!('data' in ownerBody)) throw new Error('Expected an account response')
    assert.notProperty(ownerBody.data, 'instanceName')
    const projectAccount = '/api/v1/whatsapp/account'
    const withoutId = await client.get(projectAccount).bearerToken(issued.secret)
    withoutId.assertStatus(200)
    assert.deepEqual(withoutId.body(), owner.body())
    const unauthorized = await client.get(projectAccount)
    unauthorized.assertStatus(401)
    const noAccount = await client.get(projectAccount).bearerToken(otherIssued.secret)
    noAccount.assertStatus(404)

    const qr = await client.get(`/api/v1/whatsapp/accounts/${id}/qr`).bearerToken(issued.secret)
    qr.assertStatus(200)
    assert.equal(qr.header('cache-control'), 'no-store')
    assert.deepEqual(qr.body(), {
      outcome: WhatsappConnectionOutcome.QR_AVAILABLE,
      qr: { code: 'synthetic-qr', base64: 'synthetic-base64', count: 2 },
    })
    assert.equal(calls.at(-1)?.url.pathname, `/instance/connect/${requestedInstanceName}`)
    const qrWithoutId = await client.get(`${projectAccount}/qr`).bearerToken(issued.secret)
    qrWithoutId.assertStatus(200)
    assert.equal(qrWithoutId.header('cache-control'), 'no-store')
    assert.deepEqual(qrWithoutId.body(), qr.body())
    assert.equal(calls.at(-1)?.url.pathname, `/instance/connect/${requestedInstanceName}`)
    providerConnectResponse = { count: 3 }
    const pending = await client
      .get(`/api/v1/whatsapp/accounts/${id}/qr`)
      .bearerToken(issued.secret)
    pending.assertStatus(200)
    assert.deepEqual(pending.body(), {
      outcome: WhatsappConnectionOutcome.PENDING,
      qr: { count: 3 },
    })
    providerConnectResponse = { instance: { instanceName: requestedInstanceName, state: 'open' } }
    const open = await client
      .post(`/api/v1/whatsapp/accounts/${id}/reconnect`)
      .bearerToken(issued.secret)
    open.assertStatus(200)
    assert.equal(open.header('cache-control'), 'no-store')
    assert.deepEqual(open.body(), { outcome: WhatsappConnectionOutcome.ALREADY_OPEN })
    assert.equal(calls.at(-1)?.url.pathname, `/instance/connect/${requestedInstanceName}`)
    const reconnectWithoutId = await client
      .post(`${projectAccount}/reconnect`)
      .bearerToken(issued.secret)
    reconnectWithoutId.assertStatus(200)
    assert.deepEqual(reconnectWithoutId.body(), open.body())
    assert.equal(calls.at(-1)?.url.pathname, `/instance/connect/${requestedInstanceName}`)
    const status = await client
      .get(`/api/v1/whatsapp/accounts/${id}/status`)
      .bearerToken(issued.secret)
    status.assertStatus(200)
    assert.equal(status.body().data.status, 'DISCONNECTED')
    const statusWithoutId = await client.get(`${projectAccount}/status`).bearerToken(issued.secret)
    statusWithoutId.assertStatus(200)
    assert.deepEqual(statusWithoutId.body(), status.body())
    const disconnected = await client
      .post(`/api/v1/whatsapp/accounts/${id}/disconnect`)
      .bearerToken(issued.secret)
    disconnected.assertStatus(200)
    assert.deepEqual(disconnected.body(), { status: 'disconnecting' })
    assert.equal(calls.at(-1)?.url.pathname, `/instance/logout/${requestedInstanceName}`)
    const disconnectWithoutId = await client
      .post(`${projectAccount}/disconnect`)
      .bearerToken(issued.secret)
    disconnectWithoutId.assertStatus(200)
    assert.deepEqual(disconnectWithoutId.body(), disconnected.body())
    assert.equal(calls.at(-1)?.url.pathname, `/instance/logout/${requestedInstanceName}`)
    logoutResponse = { status: 'FAILURE', error: true }
    const rejectedLogout = await client
      .post(`/api/v1/whatsapp/accounts/${id}/disconnect`)
      .bearerToken(issued.secret)
    rejectedLogout.assertStatus(502)
    providerConnectResponse = { error: true, message: 'synthetic provider failure' }
    const failedQr = await client
      .get(`/api/v1/whatsapp/accounts/${id}/qr`)
      .bearerToken(issued.secret)
    failedQr.assertStatus(502)
    const callsBeforeRejectedRequests = calls.length
    const foreign = await client
      .get(`/api/v1/whatsapp/accounts/${id}`)
      .bearerToken(otherIssued.secret)
    foreign.assertStatus(404)
    const foreignQr = await client
      .get(`/api/v1/whatsapp/accounts/${id}/qr`)
      .bearerToken(otherIssued.secret)
    foreignQr.assertStatus(404)
    const duplicate = await client.post('/api/v1/whatsapp/accounts').bearerToken(issued.secret)
    duplicate.assertStatus(409)
    assert.lengthOf(calls, callsBeforeRejectedRequests)
    rejectCreate = true
    const failed = await client.post('/api/v1/whatsapp/accounts').bearerToken(otherIssued.secret)
    failed.assertStatus(502)
    assert.notInclude(JSON.stringify(failed.body()), 'synthetic provider secret')
    assert.lengthOf(calls, callsBeforeRejectedRequests + 1)
  } finally {
    container.restore(WhatsappProviderContract)
  }
})

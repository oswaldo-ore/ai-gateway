import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { AuthenticateProjectAction } from '../../../src/modules/projects/application/actions/authenticate_project.action.js'
import { DiscoverProjectMcpToolsAction } from '../../../src/modules/projects/application/actions/discover_project_mcp_tools.action.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { AuthenticateProjectDto } from '../../../src/modules/projects/application/dtos/authenticate_project.dto.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import { ProvisionProjectAction } from '../../../src/modules/projects/application/actions/provision_project.action.js'
import { MastraMcpClient } from '../../../src/modules/projects/infrastructure/clients/mastra_mcp.client.js'
import { startMcpDiscoveryServer } from '../../fixtures/mcp_discovery_server.js'

test.group('Project MCP discovery', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('authenticates the project, discovers fresh paginated tools, and binds fingerprint to endpoint', async ({
    assert,
  }) => {
    const serverA = await startMcpDiscoveryServer({
      names: ['fixture_tool_a', 'fixture_tool_b', 'fixture_tool_c'],
      annotations: {
        fixture_tool_a: {
          title: 'Read-only fixture',
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
        fixture_tool_b: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
      },
    })
    const serverB = await startMcpDiscoveryServer({ names: ['project_b_tool'] })
    app.container.swap(McpDiscoveryContract, () => new MastraMcpClient(true))
    try {
      const provisionProject = await app.container.make(ProvisionProjectAction)
      const auth = await app.container.make(AuthenticateProjectAction)
      const createInput = await CreateProjectDto.from({
        name: 'Synthetic MCP project A',
        agentName: 'Synthetic agent',
        systemPrompt: 'Synthetic instructions',
        mcpEndpoint: serverA.endpoint,
      })
      const provisioned = await provisionProject.execute(createInput)
      const identity = await auth.execute(
        await AuthenticateProjectDto.from({ secret: provisioned.secret })
      )
      assert.isFalse('status' in identity)
      if ('status' in identity) throw new Error('Synthetic project A should authenticate')

      const discovery = await app.container.make(DiscoverProjectMcpToolsAction)
      const input = await GetProjectDto.from({ id: identity.id })
      const first = await discovery.execute(input)
      assert.equal(first.status, 'ok')
      if (first.status !== 'ok') throw new Error('Expected MCP discovery success')
      assert.deepEqual(
        first.tools.map(({ name }) => name),
        ['fixture_tool_a', 'fixture_tool_b', 'fixture_tool_c']
      )
      assert.deepEqual(first.tools[0].inputSchema, {
        type: 'object',
        properties: { query: { type: 'string' } },
        required: ['query'],
      })
      assert.deepEqual(
        first.tools.map(({ protection }) => protection),
        ['protected', 'protected', 'protected']
      )
      assert.deepEqual(first.tools[0].annotations, {
        title: 'Read-only fixture',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      })
      assert.deepEqual(first.tools[1].annotations, {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
      })
      assert.isUndefined(first.tools[2].annotations)
      assert.isFalse(JSON.stringify(first).includes(serverA.endpoint))
      assert.deepEqual(
        serverA.requests
          .filter(({ method }) => method === 'tools/list')
          .map(({ cursor }) => cursor),
        [undefined, 'page-1', 'page-2']
      )

      serverA.setTools(['changed_catalog_tool'])
      const second = await discovery.execute(input)
      assert.equal(second.status, 'ok')
      if (second.status !== 'ok') throw new Error('Expected refreshed MCP discovery success')
      assert.deepEqual(
        second.tools.map(({ name }) => name),
        ['changed_catalog_tool']
      )
      assert.equal(second.endpointFingerprint, first.endpointFingerprint)
      assert.equal(serverA.requests.filter(({ method }) => method === 'initialize').length, 2)

      const createProjectB = await CreateProjectDto.from({
        name: 'Synthetic MCP project B',
        agentName: 'Synthetic agent',
        systemPrompt: 'Synthetic instructions',
        mcpEndpoint: serverB.endpoint,
      })
      const projectB = await provisionProject.execute(createProjectB)
      const identityB = await auth.execute(
        await AuthenticateProjectDto.from({ secret: projectB.secret })
      )
      assert.isFalse('status' in identityB)
      if ('status' in identityB) throw new Error('Synthetic project B should authenticate')
      const resultB = await discovery.execute(await GetProjectDto.from({ id: identityB.id }))
      assert.equal(resultB.status, 'ok')
      if (resultB.status === 'ok')
        assert.deepEqual(
          resultB.tools.map(({ name }) => name),
          ['project_b_tool']
        )
      assert.equal(serverA.requests.filter(({ method }) => method === 'tools/list').length, 4)
      assert.equal(serverB.requests.filter(({ method }) => method === 'tools/list').length, 1)

      await db.from('projects').where('id', identity.id).update({ mcp_endpoint: serverB.endpoint })
      const changedEndpoint = await discovery.execute(input)
      assert.equal(changedEndpoint.status, 'ok')
      if (changedEndpoint.status !== 'ok') throw new Error('Expected changed endpoint discovery')
      assert.equal(
        changedEndpoint.endpointFingerprint,
        resultB.status === 'ok' ? resultB.endpointFingerprint : ''
      )
      assert.notEqual(changedEndpoint.endpointFingerprint, first.endpointFingerprint)
      assert.equal(serverB.requests.filter(({ method }) => method === 'initialize').length, 2)
      for (const fixture of [serverA, serverB]) {
        assert.isFalse(fixture.requests.some(({ method }) => method === 'tools/call'))
      }
    } finally {
      app.container.restore(McpDiscoveryContract)
      await serverA.close()
      await serverB.close()
    }
  })

  test('maps native transport failures and rejects restricted loopback TLS before contacting it', async ({
    assert,
  }) => {
    const reachableHttp = await startMcpDiscoveryServer()
    const initializationFailure = await startMcpDiscoveryServer({ mode: 'initializationFailed' })
    const discoveryFailure = await startMcpDiscoveryServer({ mode: 'discoveryFailed' })
    const authorizationRequired = await startMcpDiscoveryServer({ mode: 'authorizationRequired' })
    const redirectTarget = await startMcpDiscoveryServer()
    const redirect = await startMcpDiscoveryServer({
      mode: 'redirect',
      redirectTo: redirectTarget.endpoint,
    })
    try {
      const provisionProject = await app.container.make(ProvisionProjectAction)
      const createInput = await CreateProjectDto.from({
        name: 'Synthetic failure project',
        agentName: 'Synthetic agent',
        systemPrompt: 'Synthetic instructions',
        mcpEndpoint: reachableHttp.endpoint,
      })
      const provisioned = await provisionProject.execute(createInput)
      const input = await GetProjectDto.from({ id: provisioned.project.id })
      const restrictedDiscovery = await app.container.make(DiscoverProjectMcpToolsAction)
      assert.equal((await restrictedDiscovery.execute(input)).status, 'connectionFailed')
      await db
        .from('projects')
        .where('id', provisioned.project.id)
        .update({
          mcp_endpoint: reachableHttp.endpoint.replace('http:', 'https:'),
        })
      assert.equal((await restrictedDiscovery.execute(input)).status, 'connectionFailed')
      assert.lengthOf(reachableHttp.requests, 0)

      app.container.swap(McpDiscoveryContract, () => new MastraMcpClient(true))
      const discovery = await app.container.make(DiscoverProjectMcpToolsAction)
      await db.from('projects').where('id', provisioned.project.id).update({
        mcp_endpoint: authorizationRequired.endpoint,
      })
      const authResult = await discovery.execute(input)
      assert.equal(authResult.status, 'authorizationRequired')
      if (authResult.status === 'authorizationRequired') {
        assert.isTrue(authResult.bearerChallenge)
        assert.isTrue(authResult.resourceMetadataAdvertised)
        assert.equal(authResult.message, 'El servidor MCP requiere autorización.')
      }

      await db.from('projects').where('id', provisioned.project.id).update({
        mcp_endpoint: initializationFailure.endpoint,
      })
      assert.equal((await discovery.execute(input)).status, 'initializationFailed')
      await db.from('projects').where('id', provisioned.project.id).update({
        mcp_endpoint: discoveryFailure.endpoint,
      })
      assert.equal((await discovery.execute(input)).status, 'discoveryFailed')

      await db
        .from('projects')
        .where('id', provisioned.project.id)
        .update({ mcp_endpoint: redirect.endpoint })
      assert.equal((await discovery.execute(input)).status, 'connectionFailed')
      assert.lengthOf(redirectTarget.requests, 0)

      const unavailable = await startMcpDiscoveryServer()
      const unavailableEndpoint = unavailable.endpoint
      await unavailable.close()
      await db.from('projects').where('id', provisioned.project.id).update({
        mcp_endpoint: unavailableEndpoint,
      })
      assert.equal((await discovery.execute(input)).status, 'connectionFailed')
    } finally {
      app.container.restore(McpDiscoveryContract)
      await reachableHttp.close()
      await initializationFailure.close()
      await discoveryFailure.close()
      await authorizationRequired.close()
      await redirectTarget.close()
      await redirect.close()
    }
  })
})

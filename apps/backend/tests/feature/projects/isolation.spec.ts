import env from '#start/env'
import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { ProvisionProjectAction } from '../../../src/modules/projects/application/actions/provision_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { AuthenticateProjectAction } from '../../../src/modules/projects/application/actions/authenticate_project.action.js'
import { AuthenticateProjectDto } from '../../../src/modules/projects/application/dtos/authenticate_project.dto.js'
import { GetProjectDto } from '../../../src/modules/projects/application/dtos/get_project.dto.js'
import { DiscoverProjectMcpToolsAction } from '../../../src/modules/projects/application/actions/discover_project_mcp_tools.action.js'
import { MastraMcpClient } from '../../../src/modules/projects/infrastructure/clients/mastra_mcp.client.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { startMcpDiscoveryServer } from '../../fixtures/mcp_discovery_server.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { MastraAgentAdapter } from '../../../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'
import type { AgentConversationScopeDto } from '../../../src/modules/ai/application/dtos/agent_conversation_scope.dto.js'

test('keeps project credentials, instructions, tool catalogs, REST data, and Mastra memory tenant-scoped', async ({
  assert,
  client,
}) => {
  const suffix = randomUUID()
  const fixtureA = await startMcpDiscoveryServer({ names: ['tenant_a_tool'] })
  const fixtureB = await startMcpDiscoveryServer({ names: ['tenant_b_tool'] })
  const container = app.container
  const originalFetch = globalThis.fetch
  const memorySchema = `isolation_${suffix.replaceAll('-', '')}`
  const database = {
    id: `isolation-${suffix}`,
    host: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
    schemaName: memorySchema,
  }
  const providerRequests: string[] = []
  const generation = {
    model: { id: 'google/gemini-3.5-flash', apiKey: 'synthetic-gemini-key' },
    available: true,
    provider: 'gemini',
    configuredModel: 'gemini-3.5-flash',
  } satisfies ConstructorParameters<typeof MastraAgentAdapter>[1]
  let adapter = new MastraAgentAdapter(database, generation)
  let projectIds: string[] = []

  try {
    container.swap(McpDiscoveryContract, () => new MastraMcpClient(true))
    const provision = await container.make(ProvisionProjectAction)
    const authenticate = await container.make(AuthenticateProjectAction)
    const projects = await Promise.all([
      provision.execute(
        await CreateProjectDto.from({
          name: `Isolation A ${suffix}`,
          agentName: 'Tenant A agent',
          systemPrompt: 'TENANT_A_INSTRUCTIONS',
          mcpEndpoint: fixtureA.endpoint,
        })
      ),
      provision.execute(
        await CreateProjectDto.from({
          name: `Isolation B ${suffix}`,
          agentName: 'Tenant B agent',
          systemPrompt: 'TENANT_B_INSTRUCTIONS',
          mcpEndpoint: fixtureB.endpoint,
        })
      ),
    ])
    const identities = await Promise.all(
      projects.map(async ({ secret }) =>
        authenticate.execute(await AuthenticateProjectDto.from({ secret }))
      )
    )
    projectIds = projects.map(({ project }) => project.id)
    if (identities.some((identity) => 'status' in identity))
      throw new Error('Synthetic project credential did not authenticate')
    const authenticatedProjects = identities.filter(
      (identity): identity is Extract<typeof identity, { id: string }> => !('status' in identity)
    )

    const discovery = await container.make(DiscoverProjectMcpToolsAction)
    const catalogs = await Promise.all(
      authenticatedProjects.map(async (identity) =>
        discovery.execute(await GetProjectDto.from({ id: identity.id }))
      )
    )
    assert.deepEqual(
      catalogs.map((catalog) =>
        catalog.status === 'ok' ? catalog.tools.map(({ name }) => name) : []
      ),
      [['tenant_a_tool'], ['tenant_b_tool']]
    )
    fixtureA.setTools(['tenant_a_tool_v2'])
    const refreshedA = await discovery.execute(
      await GetProjectDto.from({ id: authenticatedProjects[0].id })
    )
    assert.deepEqual(refreshedA.status === 'ok' ? refreshedA.tools.map(({ name }) => name) : [], [
      'tenant_a_tool_v2',
    ])
    fixtureA.setTools([])
    const removedA = await discovery.execute(
      await GetProjectDto.from({ id: authenticatedProjects[0].id })
    )
    assert.equal(removedA.status, 'ok')
    if (removedA.status === 'ok') assert.isEmpty(removedA.tools)

    const accounts = await Promise.all(
      projects.map(({ project }) =>
        new WhatsappAccountRepository().create(project.id, `isolation-${suffix}-${project.id}`)
      )
    )
    if (accounts.some((account) => !account)) throw new Error('Synthetic account creation failed')
    const foreignAccount = accounts[1]
    if (!foreignAccount) throw new Error('Synthetic tenant B account is missing')
    const statusPath = `/api/v1/whatsapp/accounts/${foreignAccount.id}/status`
    const owner = await client.get(statusPath).bearerToken(projects[1].secret)
    owner.assertStatus(200)
    const denied = await client.get(statusPath).bearerToken(projects[0].secret)
    denied.assertStatus(404)

    const projectScopes: AgentConversationScopeDto[] = await Promise.all(
      authenticatedProjects.map(async (identity, index) => {
        const account = accounts[index]
        if (!account) throw new Error('Synthetic account is missing')
        const { channelIdentityId, conversationId, threadKey } = await db.transaction(
          async (trx) => {
            const senderId = await new ChannelIdentityRepository().findOrCreate(
              identity.id,
              account.id,
              '15551234567@s.whatsapp.net',
              trx
            )
            const threadId = await new ConversationRepository().findOrCreateOpen(
              identity.id,
              senderId,
              trx
            )
            return { channelIdentityId: senderId, conversationId: threadId, threadKey: senderId }
          }
        )
        return {
          projectId: identity.id,
          channelIdentityId,
          conversationId,
          threadKey,
        }
      })
    )
    const accountA = accounts[0]
    if (!accountA) throw new Error('Synthetic tenant A account is missing')
    const otherSenderScope = await db.transaction(async (trx) => {
      const projectId = projectScopes[0].projectId
      const channelIdentityId = await new ChannelIdentityRepository().findOrCreate(
        projectId,
        accountA.id,
        '15551234568@s.whatsapp.net',
        trx
      )
      const conversationId = await new ConversationRepository().findOrCreateOpen(
        projectId,
        channelIdentityId,
        trx
      )
      return { projectId, conversationId, channelIdentityId, threadKey: channelIdentityId }
    })
    globalThis.fetch = async (input, init) => {
      const request = new Request(input, init)
      assert.equal(new URL(request.url).hostname, 'generativelanguage.googleapis.com')
      const body = await request.text()
      providerRequests.push(body)
      return Response.json({
        candidates: [
          {
            content: { role: 'model', parts: [{ text: 'synthetic isolated reply' }] },
            finishReason: 'STOP',
          },
        ],
        usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
      })
    }
    const configs = projects.map(({ project }) => project.config)
    const scopedCatalogs = catalogs.map((catalog) =>
      catalog.status === 'ok'
        ? { tools: catalog.tools, endpointFingerprint: catalog.endpointFingerprint }
        : null
    )
    const turn = (index: number, scope: AgentConversationScopeDto, text: string) => ({
      scope,
      config: configs[index],
      catalog: scopedCatalogs[index],
      text,
    })
    await adapter.reply(turn(0, projectScopes[0], 'same phone tenant A marker'))
    await adapter.reply(turn(1, projectScopes[1], 'same phone tenant B marker'))
    await adapter.close()
    adapter = new MastraAgentAdapter(database, generation)
    await adapter.reply(turn(0, projectScopes[0], 'tenant A after restart'))
    await adapter.reply(turn(1, projectScopes[1], 'tenant B after restart'))
    await adapter.reply(turn(0, otherSenderScope, 'different sender marker'))

    assert.include(providerRequests[0], 'TENANT_A_INSTRUCTIONS')
    assert.include(providerRequests[0], 'tenant_a_tool')
    assert.notInclude(providerRequests[0], 'tenant_b_tool')
    assert.include(providerRequests[1], 'TENANT_B_INSTRUCTIONS')
    assert.include(providerRequests[1], 'tenant_b_tool')
    assert.notInclude(providerRequests[1], 'tenant_a_tool')
    assert.include(providerRequests[2], 'same phone tenant A marker')
    assert.notInclude(providerRequests[2], 'same phone tenant B marker')
    assert.include(providerRequests[3], 'same phone tenant B marker')
    assert.notInclude(providerRequests[3], 'same phone tenant A marker')
    assert.include(providerRequests[4], 'different sender marker')
    assert.notInclude(providerRequests[4], 'same phone tenant A marker')
    assert.notInclude(providerRequests[4], 'same phone tenant B marker')
    assert.isTrue(
      providerRequests.every((body) => !projects.some(({ secret }) => body.includes(secret)))
    )
  } finally {
    globalThis.fetch = originalFetch
    await adapter.close()
    await container.restore(McpDiscoveryContract)
    if (projectIds.length) {
      await db.transaction(async (trx) => {
        await trx.from('messages').whereIn('project_id', projectIds).delete()
        await trx.from('conversations').whereIn('project_id', projectIds).delete()
        await trx.from('channel_identities').whereIn('project_id', projectIds).delete()
        await trx.from('whatsapp_accounts').whereIn('project_id', projectIds).delete()
        await trx.from('project_tokens').whereIn('project_id', projectIds).delete()
        await trx.from('project_configs').whereIn('project_id', projectIds).delete()
        await trx.from('projects').whereIn('id', projectIds).delete()
      })
    }
    await db.rawQuery('DROP SCHEMA IF EXISTS ?? CASCADE', [memorySchema])
    await fixtureA.close()
    await fixtureB.close()
  }
})

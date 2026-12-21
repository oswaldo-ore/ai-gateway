import env from '#start/env'
import evolutionConfig from '../../../config/evolution.js'
import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { AgentProposalContract } from '../../../src/modules/ai/application/contracts/agent_proposal.contract.js'
import { AgentReplyContract } from '../../../src/modules/ai/application/contracts/agent_reply.contract.js'
import { ApproveAgentProposalContract } from '../../../src/modules/ai/application/contracts/approve_agent_proposal.contract.js'
import { MastraAgentAdapter } from '../../../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'
import { MastraMcpAdapter } from '../../../src/modules/mcp/infrastructure/adapters/mastra_mcp.adapter.js'
import { GatewayAgentToolDispatchAdapter } from '../../../src/modules/mcp/infrastructure/adapters/gateway_agent_tool_dispatch.adapter.js'
import { McpToolTransportContract } from '../../../src/modules/mcp/application/contracts/mcp_tool_transport.contract.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import { MastraMcpClient } from '../../../src/modules/projects/infrastructure/clients/mastra_mcp.client.js'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { EvolutionClient } from '../../../src/modules/channels/infrastructure/clients/evolution.client.js'

const endpoint = 'http://localhost:9876/mcp'
const schema = {
  type: 'object',
  properties: { description: { type: 'string' } },
  required: ['description'],
  additionalProperties: false,
}
const lookupSchema = {
  type: 'object',
  properties: { query: { type: 'string' } },
  required: ['query'],
  additionalProperties: false,
}

function rpc(id: unknown, result: unknown): Response {
  return Response.json({ jsonrpc: '2.0', id, result })
}

const scenarios = [
  {
    name: 'expense',
    firstMessage: 'Anota un gasto de 50 Bs',
    missingQuestion: '¿Qué categoría uso para este gasto?',
    detail: 'transporte',
    operation: '50 Bs transporte',
    lookup: 'categories',
    result: 'El gasto quedó registrado.',
  },
  {
    name: 'inventory',
    firstMessage: 'Agrega 2 unidades',
    missingQuestion: '¿De qué producto son las unidades?',
    detail: 'cuadernos',
    operation: '2 unidades de cuadernos',
    lookup: 'products',
    result: 'El inventario quedó actualizado.',
  },
] as const

const flows = [
  ...scenarios.map((scenario) => ({ scenario, provider: 'gemini' as const })),
  { scenario: scenarios[1], provider: 'openrouter' as const },
]

for (const { scenario, provider } of flows) {
  test(`runs the synthetic ${scenario.name} flow through ${provider}, Evolution, pg-boss and durable MCP approval`, async ({
    assert,
    client,
  }) => {
    const suffix = randomUUID()
    const previousSecret = evolutionConfig.webhookSecret
    const secret = `synthetic-${suffix}`
    const instance = `functional-${suffix}`
    const createProject = await app.container.make(CreateProjectAction)
    const project = await createProject.execute(
      await CreateProjectDto.from({
        name: `Functional ${suffix}`,
        agentName: `Synthetic ${scenario.name} assistant`,
        systemPrompt: 'Ask only for missing information. Report only verified tool results.',
        mcpEndpoint: endpoint,
      })
    )
    const account = await new WhatsappAccountRepository().create(project.id, instance)
    if (!account) throw new Error('Synthetic functional account creation failed.')
    await db.from('whatsapp_accounts').where('id', account.id).update({ status: 'CONNECTED' })

    let modelStep = 0
    let continuationUnavailable = provider === 'gemini' && scenario.name === 'inventory'
    const openRouterModel = 'synthetic-owner/synthetic-model:free'
    const modelKey = 'synthetic-model-key'
    let modelQuotaExhausted = false
    const lookupTool = `${scenario.name}_catalog`
    const createTool = `create_${scenario.name}`
    const registerTool = `register_${scenario.name}`
    const toolResult = 'Synthetic operation verified.'
    const modelRequests: string[] = []
    const modelResponses = [
      { text: scenario.missingQuestion },
      { name: lookupTool, args: { query: scenario.lookup } },
      { name: createTool, args: { description: scenario.operation } },
      { name: registerTool, args: { description: scenario.operation } },
      { text: scenario.result },
    ] as const
    const toolCalls: { name: string; arguments?: unknown }[] = []
    const mcpMethods: string[] = []
    const originalFetch = globalThis.fetch
    const fixtureFetch: typeof globalThis.fetch = async (input, init) => {
      const request = new Request(input, init)
      const url = new URL(request.url)
      if (url.origin === 'http://localhost:9876' && url.pathname === '/mcp') {
        if (typeof init?.body !== 'string')
          throw new Error('Expected an MCP JSON-RPC request body.')
        const message = JSON.parse(init.body) as {
          id: unknown
          method: string
          params?: { name: string; arguments?: unknown }
        }
        mcpMethods.push(message.method)
        if (message.method === 'initialize' || message.method === 'server/discover') {
          return rpc(message.id, {
            protocolVersion: '2025-11-25',
            capabilities: { tools: {} },
            serverInfo: { name: `synthetic-${scenario.name}`, version: '1.0.0' },
          })
        }
        if (message.method === 'notifications/initialized')
          return new Response(null, { status: 202 })
        if (message.method === 'tools/list') {
          return rpc(message.id, {
            tools: [
              {
                name: lookupTool,
                description: 'Read the fixture catalog.',
                inputSchema: lookupSchema,
                annotations: { readOnlyHint: true },
              },
              {
                name: createTool,
                description: 'Create a fixture record with confirmation.',
                inputSchema: schema,
                annotations: { readOnlyHint: false },
              },
              {
                name: registerTool,
                description: 'Register a fixture operation with confirmation.',
                inputSchema: schema,
              },
            ],
          })
        }
        if (message.method === 'tools/call') {
          if (!message.params) throw new Error('Expected MCP tool parameters.')
          toolCalls.push({ name: message.params.name, arguments: message.params.arguments })
          return rpc(message.id, {
            content: [
              {
                type: 'text',
                text:
                  message.params.name === lookupTool
                    ? `Synthetic catalog includes ${scenario.detail}.`
                    : toolResult,
              },
            ],
          })
        }
        throw new Error(`Unexpected synthetic MCP method: ${message.method}`)
      }
      const isOpenRouter = provider === 'openrouter'
      const providerUrl = isOpenRouter
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent'
      if (url.href === providerUrl) {
        const modelRequest = await request.text()
        const body = isOpenRouter ? JSON.parse(modelRequest) : undefined
        modelRequests.push(modelRequest)
        if (isOpenRouter) {
          assert.equal(body.model, openRouterModel)
          assert.equal(request.headers.get('authorization'), `Bearer ${modelKey}`)
          assert.notInclude(modelRequest, modelKey)
          if (modelQuotaExhausted) {
            return Response.json(
              { error: { code: 429, message: 'Synthetic daily limit exceeded' } },
              { status: 429 }
            )
          }
        }
        if (modelStep === 4 && continuationUnavailable) {
          continuationUnavailable = false
          return Response.json(
            {
              error: {
                code: 503,
                status: 'UNAVAILABLE',
                message: 'Synthetic provider unavailable',
              },
            },
            { status: 503 }
          )
        }
        const step = modelResponses[modelStep++]
        if (!step) throw new Error('Synthetic model response sequence exhausted.')
        if (isOpenRouter) {
          const message =
            'text' in step
              ? { role: 'assistant', content: step.text }
              : {
                  role: 'assistant',
                  content: null,
                  tool_calls: [
                    {
                      id: `fixture-call-${modelStep}`,
                      type: 'function',
                      ...(body.stream === true ? { index: 0 } : {}),
                      function: { name: step.name, arguments: JSON.stringify(step.args) },
                    },
                  ],
                }
          const metadata = {
            id: `fixture-generation-${modelStep}`,
            created: 1,
            model: openRouterModel,
          }
          const finishReason = 'text' in step ? 'stop' : 'tool_calls'
          if (body.stream === true) {
            const chunks = [
              { delta: message, finish_reason: null },
              { delta: {}, finish_reason: finishReason },
            ].map(
              (choice) =>
                `data: ${JSON.stringify({
                  ...metadata,
                  object: 'chat.completion.chunk',
                  choices: [{ index: 0, ...choice }],
                })}\n\n`
            )
            return new Response(`${chunks.join('')}data: [DONE]\n\n`, {
              headers: { 'content-type': 'text/event-stream' },
            })
          }
          return Response.json({
            ...metadata,
            object: 'chat.completion',
            choices: [{ index: 0, message, finish_reason: finishReason }],
            usage: { prompt_tokens: 2, completion_tokens: 1, total_tokens: 3 },
          })
        }
        const parts =
          'text' in step
            ? [{ text: step.text }]
            : [{ functionCall: { name: step.name, args: step.args } }]
        return Response.json({
          candidates: [{ content: { role: 'model', parts }, finishReason: 'STOP' }],
          usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
        })
      }
      throw new Error(`Unexpected outbound request in synthetic flow: ${url.origin}`)
    }
    const mcpClient = new MastraMcpClient(true)
    const mcpTransport = new MastraMcpAdapter(mcpClient, fixtureFetch)
    const container = app.container
    const defaultAgent = await container.make(MastraAgentAdapter)
    const dispatch = await (async () => {
      container.swap(McpDiscoveryContract, () => mcpClient)
      container.swap(McpToolTransportContract, () => mcpTransport)
      try {
        return await container.make(GatewayAgentToolDispatchAdapter)
      } finally {
        container.restore(McpDiscoveryContract)
        container.restore(McpToolTransportContract)
      }
    })()
    const schemaName = `functional_${suffix.replaceAll('-', '')}`
    const createAgent = () =>
      new MastraAgentAdapter(
        {
          id: `functional-${suffix}`,
          host: env.get('DB_HOST'),
          port: env.get('DB_PORT'),
          user: env.get('DB_USER'),
          password: env.get('DB_PASSWORD'),
          database: env.get('DB_DATABASE'),
          schemaName,
        },
        {
          model: {
            id:
              provider === 'openrouter'
                ? `openrouter/${openRouterModel}`
                : 'google/gemini-3.5-flash',
            apiKey: modelKey,
          },
          available: true,
          provider,
          configuredModel: provider === 'openrouter' ? openRouterModel : 'gemini-3.5-flash',
        },
        dispatch
      )
    let agent = createAgent()
    const evolution = new EvolutionClient(
      async (input) => {
        const url = new URL(input instanceof Request ? input.url : input)
        if (url.pathname !== `/message/sendText/${instance}`) {
          throw new Error('Unexpected Evolution instance for this synthetic flow.')
        }
        return Response.json(
          { key: { id: `outbound-${randomUUID()}`, fromMe: true } },
          { status: 201 }
        )
      },
      { apiUrl: 'https://evolution.invalid', apiKey: 'synthetic', webhookSecret: secret }
    )
    // Other feature specs share the native queue and can leave work for other projects.
    const agentFor = (projectId: string) => (projectId === project.id ? agent : defaultAgent)
    container.swap(McpDiscoveryContract, () => mcpClient)
    container.swap(AgentReplyContract, () => ({
      reply: (input) => agentFor(input.scope.projectId).reply(input),
    }))
    container.swap(AgentProposalContract, () => ({
      pending: (scope) => agentFor(scope.projectId).pending(scope),
      decline: (scope, call) => agentFor(scope.projectId).decline(scope, call),
    }))
    container.swap(ApproveAgentProposalContract, () => ({
      approve: (input) => agentFor(input.scope.projectId).approve(input),
    }))
    container.swap(WhatsappProviderContract, () => evolution)
    evolutionConfig.webhookSecret = secret

    try {
      globalThis.fetch = fixtureFetch
      const sendWebhook = async (providerId: string, text: string, stanzaId?: string) => {
        const response = await client
          .post('/api/v1/webhooks/evolution')
          .header('x-gateway-webhook-secret', secret)
          .json({
            event: 'messages.upsert',
            instance,
            data: {
              key: { id: providerId, fromMe: false, remoteJid: '15551234567@s.whatsapp.net' },
              message: { conversation: text },
              ...(stanzaId ? { contextInfo: { stanzaId } } : {}),
            },
          })
        response.assertStatus(202)
      }

      const waitForOutbound = async (count: number) => {
        const until = Date.now() + 30_000
        let outbound: {
          id: string
          text: string
          status: string
          provider_message_id: string | null
        }[] = []
        while (Date.now() < until) {
          outbound = await db
            .from('messages')
            .where('project_id', project.id)
            .where('direction', 'OUT')
            .orderBy('created_at', 'asc')
            .select('id', 'text', 'status', 'provider_message_id')
          if (
            outbound.length >= count &&
            outbound.slice(0, count).every(({ status }) => status === 'SENT')
          ) {
            return outbound
          }
          await new Promise<void>((resolve) => setTimeout(resolve, 50))
        }
        throw new Error(
          `Expected ${count} SENT messages; observed ${outbound.map(({ status }) => status).join(', ') || 'none'}.`
        )
      }
      await sendWebhook(`start-${suffix}`, scenario.firstMessage)
      const missingDetail = await waitForOutbound(1)
      assert.equal(missingDetail[0]?.text, scenario.missingQuestion)
      assert.isEmpty(toolCalls)

      await sendWebhook(`detail-${suffix}`, scenario.detail)
      const firstConfirmation = await waitForOutbound(2)
      assert.include(firstConfirmation[1]?.text ?? '', '/confirmar')
      assert.include(firstConfirmation[1]?.text ?? '', createTool)
      const read = { name: lookupTool, arguments: { query: scenario.lookup } }
      const create = { name: createTool, arguments: { description: scenario.operation } }
      const register = { name: registerTool, arguments: { description: scenario.operation } }
      const readReceipts = await db
        .from('tool_executions')
        .where('project_id', project.id)
        .select('state')
      assert.deepEqual(
        toolCalls,
        [read],
        `MCP methods: ${mcpMethods.join(', ')}; receipt states: ${readReceipts.map(({ state }) => state).join(', ')}`
      )

      const firstQuote = firstConfirmation[1]?.provider_message_id
      if (!firstQuote) throw new Error('First synthetic confirmation was not delivered.')
      if (provider === 'openrouter') {
        await agent.close()
        agent = createAgent()
      }
      await sendWebhook(`confirm-create-${suffix}`, 'Sí, confirmo', firstQuote)
      const secondConfirmation = await waitForOutbound(3)
      assert.include(secondConfirmation[2]?.text ?? '', '/confirmar')
      assert.include(secondConfirmation[2]?.text ?? '', registerTool)
      assert.deepEqual(toolCalls, [read, create])

      const secondQuote = secondConfirmation[2]?.provider_message_id
      if (!secondQuote) throw new Error('Second synthetic confirmation was not delivered.')
      await sendWebhook(`confirm-register-${suffix}`, '/confirmar', secondQuote)
      const complete = await waitForOutbound(4)
      assert.equal(complete[3]?.text, scenario.result)
      assert.deepEqual(toolCalls, [read, create, register])
      assert.equal(modelStep, 5)
      assert.lengthOf(modelRequests, provider === 'gemini' && scenario.name === 'inventory' ? 6 : 5)
      assert.include(modelRequests[1], scenario.firstMessage)
      assert.include(modelRequests[1], scenario.detail)
      assert.include(modelRequests[4], toolResult)
      assert.include(modelRequests.at(-1), toolResult)
      assert.isFalse(modelRequests.some((request) => request.includes(secret)))
      const receipts = await db
        .from('tool_executions')
        .where('project_id', project.id)
        .select('state', 'result')
        .orderBy('created_at', 'asc')
      assert.lengthOf(receipts, 3)
      assert.isTrue(receipts.every(({ state }) => state === 'SUCCEEDED'))

      await sendWebhook(`confirm-register-${suffix}`, '/confirmar', secondQuote)
      const duplicates = await db
        .from('messages')
        .where('project_id', project.id)
        .where('direction', 'IN')
        .where('provider_message_id', `confirm-register-${suffix}`)
        .select('id', 'status')
      assert.lengthOf(duplicates, 1)
      assert.equal(duplicates[0]?.status, 'PROCESSED')
      const jobs = await db
        .from('pgboss.job')
        .where('name', 'whatsapp-inbound')
        .whereRaw("data->>'messageId' = ?", [duplicates[0].id])
        .select('id')
      assert.lengthOf(jobs, 1)
      assert.deepEqual(toolCalls, [read, create, register])
      if (provider === 'openrouter') {
        modelQuotaExhausted = true
        await sendWebhook(`quota-${suffix}`, 'Otra consulta sintética')
        const unavailable = await waitForOutbound(5)
        assert.lengthOf(unavailable, 5)
        assert.equal(unavailable[4]?.text, 'No pude generar una respuesta en este momento.')
        assert.deepEqual(toolCalls, [read, create, register])
      }
    } finally {
      globalThis.fetch = originalFetch
      evolutionConfig.webhookSecret = previousSecret
      container.restore(McpDiscoveryContract)
      container.restore(AgentReplyContract)
      container.restore(AgentProposalContract)
      container.restore(ApproveAgentProposalContract)
      container.restore(WhatsappProviderContract)
      await agent.close()
      await db.rawQuery('DROP SCHEMA IF EXISTS ?? CASCADE', [schemaName])
    }
  }).timeout(60_000)
}

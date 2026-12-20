import { createHash, randomUUID } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { ToolExecutionRepository } from '../../../src/modules/mcp/infrastructure/repositories/tool_execution.repository.js'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import { ReceiptState } from '../../../src/modules/mcp/application/enums/receipt_state.enum.js'

const projects = new ProjectRepository()
const createProject = new CreateProjectAction(projects)

test.group('Tool execution receipt', (group) => {
  const projectIds: string[] = []
  group.each.teardown(async () => {
    for (const projectId of projectIds.splice(0)) {
      await db.transaction(async (trx) => {
        await trx.from('tool_executions').where('project_id', projectId).delete()
        await trx.from('messages').where('project_id', projectId).delete()
        await trx.from('conversations').where('project_id', projectId).delete()
        await trx.from('channel_identities').where('project_id', projectId).delete()
        await trx.from('whatsapp_accounts').where('project_id', projectId).delete()
        await trx.from('project_tokens').where('project_id', projectId).delete()
        await trx.from('project_configs').where('project_id', projectId).delete()
        await trx.from('projects').where('id', projectId).delete()
      })
    }
  })

  test('binds one exact proposal, claims durably once and reconciles without replay', async ({
    assert,
  }) => {
    const suffix = randomUUID()
    const project = await createProject.execute(
      await CreateProjectDto.from({
        name: `Receipt ${suffix}`,
        agentName: 'Receipt agent',
        systemPrompt: 'Synthetic instructions',
        mcpEndpoint: 'https://mcp.example.test/path',
      })
    )
    projectIds.push(project.id)
    const identityId = randomUUID()
    const conversationId = randomUUID()
    await db.transaction(async (trx) => {
      const accountId = randomUUID()
      await trx.table('whatsapp_accounts').insert({
        id: accountId,
        project_id: project.id,
        instance_name: `receipt-${suffix}`,
        status: 'DISCONNECTED',
      })
      await trx.table('channel_identities').insert({
        id: identityId,
        project_id: project.id,
        account_id: accountId,
        external_sender_id: `actor-${suffix}`,
      })
      await trx.table('conversations').insert({
        id: conversationId,
        project_id: project.id,
        identity_id: identityId,
        thread_key: `receipt-${suffix}`,
        status: 'OPEN',
      })
    })

    const endpointFingerprint = createHash('sha256')
      .update('https://mcp.example.test/path')
      .digest('hex')
    const expiresAt = DateTime.utc().plus({ minutes: 2 })
    const proposal = await ToolExecutionProposalDto.from({
      projectId: project.id,
      conversationId,
      actorId: identityId,
      runId: `run-${suffix}`,
      toolCallId: `call-${suffix}`,
      toolName: 'fixture.read',
      arguments: { z: [true, 1], a: 'safe-fixture' } as const,
      schema: { type: 'object', properties: { a: { type: 'string' } } } as const,
      endpointFingerprint,
      expiresAt,
    })
    const fingerprints = new ProposalFingerprintService()
    const expectedFingerprint = fingerprints.fingerprint(proposal)
    assert.exists(expectedFingerprint)
    assert.equal(
      fingerprints.fingerprint(
        await ToolExecutionProposalDto.from({
          ...proposal,
          arguments: { a: 'safe-fixture', z: [true, 1] },
        })
      ),
      expectedFingerprint
    )
    assert.notEqual(
      fingerprints.fingerprint(
        await ToolExecutionProposalDto.from({ ...proposal, projectId: randomUUID() })
      ),
      expectedFingerprint
    )
    assert.notEqual(
      fingerprints.fingerprint(
        await ToolExecutionProposalDto.from({ ...proposal, toolName: 'fixture.other' })
      ),
      expectedFingerprint
    )
    assert.notEqual(
      fingerprints.fingerprint(
        await ToolExecutionProposalDto.from({ ...proposal, schema: { type: 'string' } })
      ),
      expectedFingerprint
    )
    assert.notEqual(
      fingerprints.fingerprint(
        await ToolExecutionProposalDto.from({
          ...proposal,
          expiresAt: expiresAt.plus({ seconds: 1 }),
        })
      ),
      expectedFingerprint
    )
    const repository = new ToolExecutionRepository()
    await db
      .from('projects')
      .where('id', project.id)
      .update({ name: `Renamed ${suffix}` })
    await db
      .from('project_configs')
      .where('project_id', project.id)
      .update({
        agent_name: 'Benign changed agent name',
        system_prompt: 'Benign changed prompt',
        revision: project.config.revision + 1,
      })
    if (!expectedFingerprint) throw new Error('Expected a valid exact proposal fingerprint')
    const changed = await ToolExecutionProposalDto.from({ ...proposal, actorId: randomUUID() })
    assert.isNull(await repository.register(changed, expectedFingerprint))
    const changedArguments = await ToolExecutionProposalDto.from({
      ...proposal,
      arguments: { changed: true },
    })
    assert.isNull(await repository.register(changedArguments, expectedFingerprint))
    const changedSchema = await ToolExecutionProposalDto.from({
      ...proposal,
      schema: { type: 'string' },
    })
    assert.isNull(await repository.register(changedSchema, expectedFingerprint))
    const changedExpiry = await ToolExecutionProposalDto.from({
      ...proposal,
      expiresAt: expiresAt.plus({ seconds: 1 }),
    })
    assert.isNull(await repository.register(changedExpiry, expectedFingerprint))
    const changedConversation = await ToolExecutionProposalDto.from({
      ...proposal,
      conversationId: randomUUID(),
    })
    assert.isNull(await repository.register(changedConversation, expectedFingerprint))
    const changedRun = await ToolExecutionProposalDto.from({
      ...proposal,
      runId: `other-run-${suffix}`,
    })
    assert.isNull(await repository.register(changedRun, expectedFingerprint))
    const changedCall = await ToolExecutionProposalDto.from({
      ...proposal,
      toolCallId: `other-call-${suffix}`,
    })
    assert.isNull(await repository.register(changedCall, expectedFingerprint))
    await db.from('projects').where('id', project.id).update({
      mcp_endpoint: 'https://mcp.example.test/changed',
    })
    assert.isNull(await repository.register(proposal, expectedFingerprint))
    await db.from('projects').where('id', project.id).update({
      mcp_endpoint: 'https://mcp.example.test/path',
    })

    const reservations = await Promise.all([
      repository.register(proposal, expectedFingerprint),
      repository.register(proposal, expectedFingerprint),
    ])
    const [receipt] = reservations.filter((candidate) => candidate !== null)
    assert.exists(receipt)
    assert.equal(receipt?.state, 'UNCERTAIN')
    assert.notProperty(receipt, 'arguments')
    assert.notProperty(receipt, 'schema')
    assert.notProperty(receipt, 'actorId')
    assert.equal(reservations.filter((candidate) => candidate !== null).length, 1)

    if (!receipt) throw new Error('Expected one winning proposal reservation')
    const reconciled = await repository.reconcile(project.id, conversationId, receipt.id, {
      outcome: ReceiptState.SUCCEEDED,
      receipt: 'fixture:result-1',
    })
    assert.equal(reconciled?.state, 'SUCCEEDED')
    assert.deepEqual(reconciled?.result, {
      outcome: ReceiptState.SUCCEEDED,
      receipt: 'fixture:result-1',
    })
    assert.isNull(
      await repository.reconcile(project.id, conversationId, receipt.id, {
        outcome: ReceiptState.FAILED,
        receipt: 'fixture:duplicate',
      })
    )
    assert.isNull(
      await repository.reconcile(project.id, randomUUID(), receipt.id, {
        outcome: ReceiptState.FAILED,
        receipt: 'fixture:wrong-conversation',
      })
    )
    assert.isNull(
      await repository.reconcile(project.id, conversationId, receipt.id, {
        outcome: ReceiptState.FAILED,
        receipt: 'x'.repeat(129),
      })
    )
  })

  test('rejects an expired proposal without creating a receipt', async ({ assert }) => {
    const suffix = randomUUID()
    const project = await createProject.execute(
      await CreateProjectDto.from({
        name: `Expired receipt ${suffix}`,
        agentName: 'Receipt agent',
        systemPrompt: 'Synthetic instructions',
        mcpEndpoint: 'https://mcp.example.test/path',
      })
    )
    projectIds.push(project.id)
    const identityId = randomUUID()
    const conversationId = randomUUID()
    await db.transaction(async (trx) => {
      const accountId = randomUUID()
      await trx.table('whatsapp_accounts').insert({
        id: accountId,
        project_id: project.id,
        instance_name: `expired-receipt-${suffix}`,
        status: 'DISCONNECTED',
      })
      await trx.table('channel_identities').insert({
        id: identityId,
        project_id: project.id,
        account_id: accountId,
        external_sender_id: `expired-actor-${suffix}`,
      })
      await trx.table('conversations').insert({
        id: conversationId,
        project_id: project.id,
        identity_id: identityId,
        thread_key: `expired-receipt-${suffix}`,
        status: 'OPEN',
      })
    })
    const proposal = await ToolExecutionProposalDto.from({
      projectId: project.id,
      conversationId,
      actorId: identityId,
      runId: `run-${suffix}`,
      toolCallId: `call-${suffix}`,
      toolName: 'fixture.read',
      arguments: {},
      schema: {},
      endpointFingerprint: createHash('sha256')
        .update('https://mcp.example.test/path')
        .digest('hex'),
      expiresAt: DateTime.utc().minus({ seconds: 1 }),
    })
    const proposalFingerprint = new ProposalFingerprintService().fingerprint(proposal)
    assert.exists(proposalFingerprint)
    if (!proposalFingerprint) throw new Error('Expected a valid expired proposal fingerprint')
    assert.isNull(await new ToolExecutionRepository().register(proposal, proposalFingerprint))
  })
})

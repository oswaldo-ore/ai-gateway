import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'

const fingerprints = new ProposalFingerprintService()
const base = {
  projectId: '11111111-1111-4111-8111-111111111111',
  conversationId: '22222222-2222-4222-8222-222222222222',
  actorId: '33333333-3333-4333-8333-333333333333',
  runId: 'golden-run',
  toolCallId: 'golden-call',
  toolName: 'fixture_read',
  schema: { type: 'object' },
  endpointFingerprint: 'a'.repeat(64),
}

test('preserves the exact Unicode code-point canonical fingerprint', async ({ assert }) => {
  const expiresAt = DateTime.fromISO('2030-01-02T03:04:05.006+02:00')
  const proposal = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { '\u{10000}': 'astral', '\uE000': 'bmp', 'z': [1, null, true] },
    expiresAt,
  })

  assert.strictEqual(proposal.expiresAt, expiresAt)
  assert.equal(
    fingerprints.fingerprint(proposal),
    '47f1e07099ceeb0152cd2b0ca8640f89abbe722250f977fbcff3f56822baf51a'
  )
})

test('operation fingerprint excludes expiry but binds the complete operation', async ({
  assert,
}) => {
  const first = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { query: 'one' },
    expiresAt: null,
  })
  const sameOperation = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { query: 'one' },
    expiresAt: DateTime.utc().plus({ minutes: 10 }),
  })
  const changedOperation = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { query: 'two' },
    expiresAt: null,
  })

  assert.equal(
    fingerprints.operationFingerprint(first),
    fingerprints.operationFingerprint(sameOperation)
  )
  assert.notEqual(
    fingerprints.operationFingerprint(first),
    fingerprints.operationFingerprint(changedOperation)
  )
})

test('preserves shared JSON references and rejects invalid boundary values', async ({ assert }) => {
  const shared = { value: 'same object' }
  const sharedProposal = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { first: shared, second: shared },
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
  })
  assert.isNotNull(fingerprints.fingerprint(sharedProposal))

  const nullableProposal = await ToolExecutionProposalDto.from({
    ...base,
    arguments: null,
    schema: null,
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
  })
  assert.isNotNull(fingerprints.fingerprint(nullableProposal))

  const inheritedEntry = Object.setPrototypeOf(
    ['ignored'],
    Object.assign(Object.create(Array.prototype), { 0: null })
  )
  const inheritedArrayProposal = await ToolExecutionProposalDto.from({
    ...base,
    arguments: inheritedEntry,
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
  })
  assert.isNotNull(fingerprints.fingerprint(inheritedArrayProposal))

  const cyclic: { self?: unknown } = {}
  cyclic.self = cyclic
  await assert.rejects(() =>
    ToolExecutionProposalDto.from({
      ...base,
      arguments: cyclic,
      expiresAt: DateTime.utc().plus({ minutes: 1 }),
    })
  )

  const sparse: unknown[] = []
  sparse.length = 1
  await assert.rejects(() =>
    ToolExecutionProposalDto.from({
      ...base,
      arguments: sparse,
      expiresAt: DateTime.utc().plus({ minutes: 1 }),
    })
  )

  const invalidExpiry = await ToolExecutionProposalDto.from({
    ...base,
    arguments: {},
    expiresAt: null,
  })
  assert.isNull(fingerprints.fingerprint(invalidExpiry))
  const invalidEndpoint = await ToolExecutionProposalDto.from({
    ...base,
    endpointFingerprint: 'not-a-sha256-digest',
    arguments: {},
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
  })
  assert.isNull(fingerprints.fingerprint(invalidEndpoint))
  await assert.rejects(() =>
    ToolExecutionProposalDto.from({
      ...base,
      arguments: {},
      expiresAt: '2030-01-02T03:04:05.006+02:00',
    })
  )

  const oversizedKey = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { ['k'.repeat(1025)]: true },
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
  })
  assert.isNull(fingerprints.fingerprint(oversizedKey))

  let nested: string | { child: unknown } = 'leaf'
  for (let depth = 0; depth < 64; depth += 1) nested = { child: nested }
  const deepestAllowed = await ToolExecutionProposalDto.from({
    ...base,
    arguments: nested,
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
  })
  assert.isNotNull(fingerprints.fingerprint(deepestAllowed))
  const tooDeep = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { child: nested },
    expiresAt: deepestAllowed.expiresAt,
  })
  assert.isNull(fingerprints.fingerprint(tooDeep))

  const oversizedValue = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { text: 'x'.repeat(64 * 1024) },
    expiresAt: DateTime.utc().plus({ minutes: 1 }),
  })
  assert.isNull(fingerprints.fingerprint(oversizedValue))
})

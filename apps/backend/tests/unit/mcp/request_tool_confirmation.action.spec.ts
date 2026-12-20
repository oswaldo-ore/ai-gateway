import { test } from '@japa/runner'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import { RequestToolConfirmationAction } from '../../../src/modules/mcp/application/actions/request_tool_confirmation.action.js'

const action = new RequestToolConfirmationAction(new ProposalFingerprintService())
const base = {
  projectId: '11111111-1111-4111-8111-111111111111',
  conversationId: '22222222-2222-4222-8222-222222222222',
  actorId: '33333333-3333-4333-8333-333333333333',
  runId: 'internal-run-id',
  toolCallId: 'internal-call-id',
  toolName: 'fixture_read',
  schema: { type: 'object', description: 'internal schema detail' },
  endpointFingerprint: 'a'.repeat(64),
}

test('presents the exact tool and complete JSON arguments without internal scope', async ({
  assert,
}) => {
  const proposal = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { query: 'full value', nested: [1, null, true] },
    expiresAt: null,
  })

  const presentation = action.execute(proposal)
  assert.isNotNull(presentation)
  if (presentation === null) throw new Error('Expected a bounded tool confirmation presentation.')
  assert.include(presentation.text, '"fixture_read"')
  assert.include(presentation.text, '{"query":"full value","nested":[1,null,true]}')
  assert.include(presentation.text, '/confirmar')
  assert.include(presentation.text, '/cancelar')
  assert.notInclude(presentation.text, 'internal-run-id')
  assert.notInclude(presentation.text, 'internal-call-id')
  assert.notInclude(presentation.text, 'internal schema detail')
  assert.notInclude(presentation.text, 'a'.repeat(64))
  assert.match(presentation.operationFingerprint, /^[0-9a-f]{64}$/u)
})

test('refuses presentations that exceed the safe text bound or have no operation digest', async ({
  assert,
}) => {
  const oversized = await ToolExecutionProposalDto.from({
    ...base,
    arguments: { value: 'x'.repeat(4096) },
    expiresAt: null,
  })
  assert.isNull(action.execute(oversized))

  const invalidOperation = await ToolExecutionProposalDto.from({
    ...base,
    endpointFingerprint: 'invalid',
    arguments: {},
    expiresAt: null,
  })
  assert.isNull(action.execute(invalidOperation))
})

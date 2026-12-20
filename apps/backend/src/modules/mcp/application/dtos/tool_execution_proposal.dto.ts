import vine, { ValidationError } from '@vinejs/vine'
import { DateTime } from 'luxon'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'
import type { McpJsonValue } from '../../../projects/api.js'
import { JsonHelper } from '../helpers/json.helper.js'

const identity: unique symbol = Symbol()

const jsonValue = vine
  .any()
  .nullable()
  .transform((value: unknown): McpJsonValue => {
    if (JsonHelper.isJsonValue(value)) return value
    throw new ValidationError([
      { field: 'proposal', rule: 'json', message: 'The proposal value must be valid JSON.' },
    ])
  })

const expiresAt = vine
  .any()
  .nullable()
  .transform((value: unknown): DateTime | null => {
    if (value === null) return null
    if (DateTime.isDateTime(value)) return value
    throw new ValidationError([
      { field: 'expiresAt', rule: 'dateTime', message: 'The expiry must be a DateTime value.' },
    ])
  })

export const ToolExecutionProposalDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string(),
    conversationId: vine.string(),
    actorId: vine.string(),
    runId: vine.string(),
    toolCallId: vine.string(),
    toolName: vine.string(),
    arguments: jsonValue,
    schema: jsonValue,
    endpointFingerprint: vine.string(),
    expiresAt,
  },
  messages: {},
})
export type ToolExecutionProposalDto = DtoOf<typeof ToolExecutionProposalDto>

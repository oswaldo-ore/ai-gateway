import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const IssueProjectTokenDto = Build.dto({
  identity,
  validator: { projectId: vine.string().uuid(), mode: vine.enum(['issue', 'rotate']) },
  messages: {},
})
export type IssueProjectTokenDto = DtoOf<typeof IssueProjectTokenDto>

import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const ProcessMessageDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string().uuid(),
    accountId: vine.string().uuid(),
    identityId: vine.string().uuid(),
    conversationId: vine.string().uuid(),
    messageId: vine.string().uuid(),
    replyToProviderMessageId: vine.string().trim().minLength(1).maxLength(255).optional(),
  },
  messages: {},
})

export type ProcessMessageDto = DtoOf<typeof ProcessMessageDto>

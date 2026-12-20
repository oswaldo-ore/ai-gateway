import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const GenerateAgentReplyDto = Build.dto({
  identity,
  validator: {
    text: vine.string().trim().minLength(1),
    // Only the internal caller may supply this scope, from authenticated and persisted data.
    scope: vine.object({
      projectId: vine.string().uuid(),
      channelIdentityId: vine.string().uuid(),
      conversationId: vine.string().uuid(),
      threadKey: vine.string().minLength(1).maxLength(255),
    }),
  },
  messages: { 'text.minLength': 'El mensaje no puede estar vacío.' },
})
export type GenerateAgentReplyDto = DtoOf<typeof GenerateAgentReplyDto>

import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const CompleteMessageProcessingDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string().uuid(),
    messageId: vine.string().uuid(),
    conversationId: vine.string().uuid(),
    claimToken: vine.string().uuid(),
    replyText: vine.string().nullable(),
    recipientE164: vine.string().nullable(),
    confirmationFingerprint: vine
      .string()
      .regex(/^[0-9a-f]{64}$/u)
      .optional(),
  },
  messages: {},
})

export type CompleteMessageProcessingDto = DtoOf<typeof CompleteMessageProcessingDto>

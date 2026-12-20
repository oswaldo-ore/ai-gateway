import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const CancelToolConfirmationDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string().trim().uuid(),
    channelIdentityId: vine.string().trim().uuid(),
    conversationId: vine.string().trim().uuid(),
    threadKey: vine.string().minLength(1).maxLength(255),
    runId: vine.string().trim().minLength(1).maxLength(255),
    toolCallId: vine.string().trim().minLength(1).maxLength(255),
  },
  messages: {},
})

export type CancelToolConfirmationDto = DtoOf<typeof CancelToolConfirmationDto>

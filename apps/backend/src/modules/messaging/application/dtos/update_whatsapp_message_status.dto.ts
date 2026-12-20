import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()
export const UpdateWhatsappMessageStatusDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string().uuid(),
    fromMe: vine.boolean({ strict: true }),
    providerMessageId: vine.string().optional(),
    status: vine.string(),
  },
  messages: {},
})
export type UpdateWhatsappMessageStatusDto = DtoOf<typeof UpdateWhatsappMessageStatusDto>

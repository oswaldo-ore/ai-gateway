import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()
export const ReceiveWhatsappMessageDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string().uuid(),
    accountId: vine.string().uuid(),
    fromMe: vine.boolean({ strict: true }),
    providerMessageId: vine.string().optional(),
    remoteJid: vine.string().optional(),
    remoteJidAlt: vine.string().optional(),
    text: vine.string().optional(),
    replyToProviderMessageId: vine.string().trim().minLength(1).maxLength(255).optional(),
  },
  messages: {},
})
export type ReceiveWhatsappMessageDto = DtoOf<typeof ReceiveWhatsappMessageDto>

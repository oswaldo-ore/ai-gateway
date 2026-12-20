import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const GenerateAgentReplyDto = Build.dto({
  identity,
  validator: { text: vine.string().trim().minLength(1) },
  messages: { 'text.minLength': 'El mensaje no puede estar vacío.' },
})
export type GenerateAgentReplyDto = DtoOf<typeof GenerateAgentReplyDto>

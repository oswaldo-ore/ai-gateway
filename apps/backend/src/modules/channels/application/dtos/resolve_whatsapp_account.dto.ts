import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()
export const ResolveWhatsappAccountDto = Build.dto({
  identity,
  validator: { instanceName: vine.string().trim().minLength(1).maxLength(128) },
  messages: {},
})
export type ResolveWhatsappAccountDto = DtoOf<typeof ResolveWhatsappAccountDto>

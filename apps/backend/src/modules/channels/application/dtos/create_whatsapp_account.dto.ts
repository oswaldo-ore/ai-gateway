import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'
import vine from '@vinejs/vine'

const identity: unique symbol = Symbol()
export const CreateWhatsappAccountDto = Build.dto({
  identity,
  validator: { projectId: vine.string().uuid() },
  messages: {},
})
export type CreateWhatsappAccountDto = DtoOf<typeof CreateWhatsappAccountDto>

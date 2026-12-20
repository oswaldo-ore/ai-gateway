import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()
export const GetWhatsappAccountDto = Build.dto({
  identity,
  validator: { accountId: vine.string().uuid().optional() },
  messages: { 'accountId.uuid': 'Invalid account identifier.' },
})
export type GetWhatsappAccountDto = DtoOf<typeof GetWhatsappAccountDto>

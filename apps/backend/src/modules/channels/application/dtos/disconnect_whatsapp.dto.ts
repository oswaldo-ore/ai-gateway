import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()
export const DisconnectWhatsappDto = Build.dto({
  identity,
  validator: { accountId: vine.string().uuid().optional() },
  messages: {},
})
export type DisconnectWhatsappDto = DtoOf<typeof DisconnectWhatsappDto>

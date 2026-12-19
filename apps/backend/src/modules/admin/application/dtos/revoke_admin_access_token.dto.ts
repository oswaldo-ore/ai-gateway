import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const RevokeAdminAccessTokenDto = Build.dto({
  identity,
  validator: {
    adminId: vine.number({ strict: true }).withoutDecimals().positive(),
    identifier: vine.unionOfTypes([vine.string(), vine.number({ strict: true })]),
  },
  messages: {},
})
export type RevokeAdminAccessTokenDto = DtoOf<typeof RevokeAdminAccessTokenDto>

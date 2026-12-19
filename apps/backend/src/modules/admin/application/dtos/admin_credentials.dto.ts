import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const AdminCredentialsDto = Build.dto({
  identity,
  validator: {
    email: vine.string().email().maxLength(254),
    password: vine.string(),
  },
  messages: {},
})
export type AdminCredentialsDto = DtoOf<typeof AdminCredentialsDto>

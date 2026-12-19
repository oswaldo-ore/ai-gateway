import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const AuthenticateProjectDto = Build.dto({
  identity,
  validator: {
    secret: vine
      .string()
      .fixedLength(47)
      .regex(/^agt_[A-Za-z0-9_-]{43}$/),
  },
  messages: {},
})
export type AuthenticateProjectDto = DtoOf<typeof AuthenticateProjectDto>

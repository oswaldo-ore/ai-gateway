import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const GetProjectDto = Build.dto({
  identity,
  validator: { id: vine.string().uuid() },
  messages: {},
})
export type GetProjectDto = DtoOf<typeof GetProjectDto>

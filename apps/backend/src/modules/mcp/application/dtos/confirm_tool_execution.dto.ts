import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const ConfirmToolExecutionDto = Build.dto({
  identity,
  validator: {
    threadKey: vine.string().minLength(1).maxLength(255).regex(/\S/u),
    expectedFingerprint: vine.string().regex(/^[0-9a-f]{64}$/u),
  },
  messages: {},
})

export type ConfirmToolExecutionDto = DtoOf<typeof ConfirmToolExecutionDto>

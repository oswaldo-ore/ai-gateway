import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'
import { EvolutionConnectionState } from '../enums/evolution_connection_state.enum.js'

const identity: unique symbol = Symbol()
export const UpdateWhatsappConnectionDto = Build.dto({
  identity,
  validator: {
    projectId: vine.string().uuid(),
    accountId: vine.string().uuid(),
    state: vine.enum([
      EvolutionConnectionState.OPEN,
      EvolutionConnectionState.CONNECTING,
      EvolutionConnectionState.CLOSE,
      EvolutionConnectionState.REFUSED,
    ]),
    wuid: vine.string().optional(),
  },
  messages: {},
})
export type UpdateWhatsappConnectionDto = DtoOf<typeof UpdateWhatsappConnectionDto>

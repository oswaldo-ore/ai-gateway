import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'
import { EvolutionWebhookEvent } from '../enums/evolution_webhook_event.enum.js'
import { EvolutionConnectionState } from '../../../channels/api.js'

const identity: unique symbol = Symbol()
const replyContext = vine
  .any()
  .nullable()
  .optional()
  .transform((value: unknown): Readonly<{ stanzaId?: string }> | undefined => {
    if (typeof value !== 'object' || value === null || !('stanzaId' in value)) return undefined
    const stanzaId = value.stanzaId
    if (typeof stanzaId !== 'string') return undefined
    const normalized = stanzaId.trim()
    return normalized.length > 0 && normalized.length <= 255 ? { stanzaId: normalized } : undefined
  })

export const ReceiveWebhookDto = Build.dto({
  identity,
  validator: {
    event: vine.string().trim().minLength(1).maxLength(100),
    instance: vine.string().trim().minLength(1).maxLength(128),
    data: vine.union([
      vine.union.if(
        (_value, field) =>
          vine.helpers.getNestedValue('event', field) === EvolutionWebhookEvent.CONNECTION_UPDATE,
        vine.object({
          state: vine.enum([
            EvolutionConnectionState.OPEN,
            EvolutionConnectionState.CONNECTING,
            EvolutionConnectionState.CLOSE,
            EvolutionConnectionState.REFUSED,
          ]),
          wuid: vine.string().optional(),
        })
      ),
      vine.union.if(
        (_value, field) =>
          vine.helpers.getNestedValue('event', field) === EvolutionWebhookEvent.MESSAGES_UPSERT,
        vine.object({
          key: vine.object({
            id: vine.string().trim().minLength(1).maxLength(255),
            fromMe: vine.boolean({ strict: true }),
            remoteJid: vine.string().trim().minLength(1).maxLength(255),
            remoteJidAlt: vine.string().trim().minLength(1).maxLength(255).optional(),
          }),
          message: vine
            .object({
              conversation: vine.string().optional(),
            })
            .optional(),
          contextInfo: replyContext,
        })
      ),
      vine.union.if(
        (_value, field) =>
          vine.helpers.getNestedValue('event', field) === EvolutionWebhookEvent.MESSAGES_UPDATE,
        vine.object({
          keyId: vine.string().trim().minLength(1).maxLength(255),
          status: vine.string().trim().minLength(1).maxLength(100),
          fromMe: vine.boolean({ strict: true }),
        })
      ),
      vine.union.else(vine.object({})),
    ]),
  },
  messages: {},
})
type ConnectionData = Readonly<{ state: EvolutionConnectionState; wuid?: string }>
type UpsertData = Readonly<{
  key: Readonly<{
    id: string
    fromMe: boolean
    remoteJid: string
    remoteJidAlt?: string
  }>
  message?: Readonly<{ conversation?: string }>
  contextInfo?: Readonly<{ stanzaId?: string }>
}>
type ReceiptData = Readonly<{ keyId: string; status: string; fromMe: boolean }>
export type ReceiveWebhookDto = DtoOf<typeof ReceiveWebhookDto> &
  Readonly<{ data: ConnectionData | UpsertData | ReceiptData | Readonly<Record<never, never>> }>

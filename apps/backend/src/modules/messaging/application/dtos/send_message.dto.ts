import vine from '@vinejs/vine'
import { Build } from '../../../../shared/application/dtos/build.js'
import type { DtoOf } from '../../../../shared/application/dtos/dto_of.js'

const identity: unique symbol = Symbol()

export const SendWhatsappMessageDto = Build.dto({
  identity,
  validator: {
    accountId: vine.string().uuid().optional(),
    number: vine
      .string()
      .trim()
      .regex(/^\+?[1-9][0-9]{1,14}$/u),
    text: vine.string().maxLength(4096).regex(/\S/u),
  },
  messages: {
    'accountId.uuid': 'Invalid WhatsApp account identifier.',
    'number.regex': 'Enter a valid E.164 phone number.',
    'text.required': 'Message text is required.',
    'text.maxLength': 'Message text is too long.',
    'text.regex': 'Message text cannot be blank.',
  },
})

export type SendWhatsappMessageDto = DtoOf<typeof SendWhatsappMessageDto>

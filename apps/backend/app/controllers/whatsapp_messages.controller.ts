import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { GetWhatsappMessageAction } from '../../src/modules/messaging/application/actions/get_whatsapp_message.action.js'
import { SendWhatsappMessageAction } from '../../src/modules/messaging/application/actions/send_message.action.js'
import { GetWhatsappMessageDto } from '../../src/modules/messaging/application/dtos/get_whatsapp_message.dto.js'
import { SendWhatsappMessageDto } from '../../src/modules/messaging/application/dtos/send_message.dto.js'
import { WhatsappSendOutcome } from '../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'
import WhatsappMessagesResource from '../transformers/whatsapp_messages.resource.js'

@inject()
export default class WhatsappMessagesController {
  constructor(
    private readonly sendAction: SendWhatsappMessageAction,
    private readonly getAction: GetWhatsappMessageAction
  ) {}

  async store(ctx: HttpContext) {
    const { params, request, response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const body = request.body()
    let text: unknown = body.text
    if (request.bodyType === 'json') {
      const raw = request.raw()
      if (raw) {
        try {
          const rawBody: unknown = JSON.parse(raw)
          if (typeof rawBody === 'object' && rawBody !== null && 'text' in rawBody)
            text = rawBody.text
        } catch {
          // The native JSON body parser has already rejected malformed JSON.
        }
      }
    }
    const input = await SendWhatsappMessageDto.from({
      accountId: params.accountId,
      number: body.number,
      text,
    })
    const result = await this.sendAction.execute(input, integrationProject.id)
    if (result.outcome === WhatsappSendOutcome.ACCOUNT_NOT_FOUND)
      return response.notFound({ message: 'WhatsApp account not found.' })
    if (result.outcome === WhatsappSendOutcome.ACCOUNT_NOT_CONNECTED)
      return response.conflict({ message: 'WhatsApp account is not connected.' })
    return response.created(await ctx.serialize(WhatsappMessagesResource.transform(result.message)))
  }

  async show(ctx: HttpContext) {
    const { params, response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const input = await GetWhatsappMessageDto.from({
      accountId: params.accountId,
      messageId: params.messageId,
    })
    const message = await this.getAction.execute(input, integrationProject.id)
    if (!message) return response.notFound({ message: 'WhatsApp message not found.' })
    return response.ok(await ctx.serialize(WhatsappMessagesResource.transform(message)))
  }
}

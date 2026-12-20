import { timingSafeEqual } from 'node:crypto'
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { ValidationError } from '@vinejs/vine'
import evolutionConfig from '#config/evolution'
import { ReceiveWebhookAction } from '../../src/modules/messaging/application/actions/receive_webhook.action.js'
import { ReceiveWebhookDto } from '../../src/modules/messaging/application/dtos/receive_webhook.dto.js'
import EvolutionWebhooksResource from '../transformers/evolution_webhooks.resource.js'

@inject()
export default class EvolutionWebhooksController {
  constructor(private readonly action: ReceiveWebhookAction) {}

  async store(ctx: HttpContext) {
    const { request, response } = ctx
    const secret = evolutionConfig.webhookSecret
    if (!secret)
      return response.serviceUnavailable({ message: 'Webhook authentication is unavailable.' })

    const supplied = request.header('x-gateway-webhook-secret')
    if (!supplied || !this.secretsMatch(supplied, secret))
      return response.unauthorized({ message: 'Invalid webhook credentials.' })

    try {
      const dto = await ReceiveWebhookDto.from(request.body())
      const result = await this.action.execute(dto)
      response.status(202)
      return ctx.serialize(EvolutionWebhooksResource.transform({ outcome: result }))
    } catch (error) {
      if (error instanceof ValidationError)
        return response.badRequest({ message: 'Invalid webhook payload.' })
      return response.serviceUnavailable({ message: 'Webhook could not be durably accepted.' })
    }
  }

  private secretsMatch(supplied: string, expected: string): boolean {
    const suppliedBytes = Buffer.from(supplied)
    const expectedBytes = Buffer.from(expected)
    return (
      suppliedBytes.byteLength === expectedBytes.byteLength &&
      timingSafeEqual(suppliedBytes, expectedBytes)
    )
  }
}

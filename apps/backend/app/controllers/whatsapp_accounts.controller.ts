import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { CreateWhatsappAccountAction } from '../../src/modules/channels/application/actions/create_whatsapp_account.action.js'
import { GetWhatsappAccountAction } from '../../src/modules/channels/application/actions/get_whatsapp_account.action.js'
import { CreateWhatsappAccountDto } from '../../src/modules/channels/application/dtos/create_whatsapp_account.dto.js'
import { GetWhatsappAccountDto } from '../../src/modules/channels/application/dtos/get_whatsapp_account.dto.js'
import { RequestWhatsappQrAction } from '../../src/modules/channels/application/actions/request_whatsapp_qr.action.js'
import { GetWhatsappStatusAction } from '../../src/modules/channels/application/actions/get_whatsapp_status.action.js'
import { DisconnectWhatsappAction } from '../../src/modules/channels/application/actions/disconnect_whatsapp.action.js'
import { ReconnectWhatsappAction } from '../../src/modules/channels/application/actions/reconnect_whatsapp.action.js'
import { RequestWhatsappQrDto } from '../../src/modules/channels/application/dtos/request_whatsapp_qr.dto.js'
import { GetWhatsappStatusDto } from '../../src/modules/channels/application/dtos/get_whatsapp_status.dto.js'
import { DisconnectWhatsappDto } from '../../src/modules/channels/application/dtos/disconnect_whatsapp.dto.js'
import { ReconnectWhatsappDto } from '../../src/modules/channels/application/dtos/reconnect_whatsapp.dto.js'
import { WhatsappConnectionOutcome } from '../../src/modules/channels/application/enums/whatsapp_connection_outcome.enum.js'
import { WhatsappProvisionOutcome } from '../../src/modules/channels/application/enums/whatsapp_provision_outcome.enum.js'
import WhatsappAccountsResource from '../transformers/whatsapp_accounts.resource.js'
import WhatsappConnectionResource from '../transformers/whatsapp_connection.resource.js'

@inject()
export default class WhatsappAccountsController {
  constructor(
    private readonly createAction: CreateWhatsappAccountAction,
    private readonly getAction: GetWhatsappAccountAction,
    private readonly qrAction: RequestWhatsappQrAction,
    private readonly statusAction: GetWhatsappStatusAction,
    private readonly disconnectAction: DisconnectWhatsappAction,
    private readonly reconnectAction: ReconnectWhatsappAction
  ) {}

  async store(ctx: HttpContext) {
    const { response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const input = await CreateWhatsappAccountDto.from({ projectId: integrationProject.id })
    const result = await this.createAction.execute(input)
    switch (result.kind) {
      case WhatsappProvisionOutcome.CREATED:
        return response.created(
          await ctx.serialize(WhatsappAccountsResource.transform(result.account))
        )
      case WhatsappProvisionOutcome.CONFLICT:
        return response.conflict({ message: 'WhatsApp account already exists.' })
      case WhatsappProvisionOutcome.UNAVAILABLE:
        return response.serviceUnavailable({ message: 'WhatsApp provisioning is unavailable.' })
      case WhatsappProvisionOutcome.FAILED:
        return response.badGateway({ message: 'WhatsApp provisioning failed.' })
    }
  }

  async show(ctx: HttpContext) {
    const { params, response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const input = await GetWhatsappAccountDto.from({ accountId: params.accountId })
    const account = await this.getAction.execute(input, integrationProject.id)
    if (!account) return response.notFound({ message: 'WhatsApp account not found.' })
    return response.ok(await ctx.serialize(WhatsappAccountsResource.transform(account)))
  }

  async qr(ctx: HttpContext) {
    const { params, response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const input = await RequestWhatsappQrDto.from({ accountId: params.accountId })
    const result = await this.qrAction.execute(input, integrationProject.id)
    response.header('Cache-Control', 'no-store')

    switch (result.outcome) {
      case WhatsappConnectionOutcome.NOT_FOUND:
        return response.notFound({ message: 'WhatsApp account not found.' })
      case WhatsappConnectionOutcome.PROVISIONING:
        return response.conflict({ message: 'WhatsApp account is provisioning.' })
      case WhatsappConnectionOutcome.UNAVAILABLE:
        return response.serviceUnavailable({ message: 'Evolution is unavailable.' })
      case WhatsappConnectionOutcome.FAILED:
        return response.badGateway({ message: 'Evolution QR request failed.' })
      default:
        return response.ok(
          await ctx.serialize.withoutWrapping(WhatsappConnectionResource.transform(result))
        )
    }
  }

  async status(ctx: HttpContext) {
    const { params, response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const input = await GetWhatsappStatusDto.from({ accountId: params.accountId })
    const account = await this.statusAction.execute(input, integrationProject.id)
    if (!account) return response.notFound({ message: 'WhatsApp account not found.' })
    return response.ok(await ctx.serialize(WhatsappAccountsResource.transform(account)))
  }

  async disconnect(ctx: HttpContext) {
    const { params, response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const input = await DisconnectWhatsappDto.from({ accountId: params.accountId })
    const result = await this.disconnectAction.execute(input, integrationProject.id)
    if (result.outcome === WhatsappConnectionOutcome.NOT_FOUND)
      return response.notFound({ message: 'WhatsApp account not found.' })
    if (result.outcome === WhatsappConnectionOutcome.PROVISIONING)
      return response.conflict({ message: 'WhatsApp account is provisioning.' })
    if (result.outcome === WhatsappConnectionOutcome.UNAVAILABLE)
      return response.serviceUnavailable({ message: 'Evolution is unavailable.' })
    if (result.outcome === WhatsappConnectionOutcome.FAILED)
      return response.badGateway({ message: 'Evolution disconnect failed.' })
    return response.ok({ status: 'disconnecting' })
  }

  async reconnect(ctx: HttpContext) {
    const { params, response, integrationProject } = ctx
    if (!integrationProject)
      return response.unauthorized({ message: 'Invalid project credentials.' })
    const input = await ReconnectWhatsappDto.from({ accountId: params.accountId })
    const result = await this.reconnectAction.execute(input, integrationProject.id)
    response.header('Cache-Control', 'no-store')

    switch (result.outcome) {
      case WhatsappConnectionOutcome.NOT_FOUND:
        return response.notFound({ message: 'WhatsApp account not found.' })
      case WhatsappConnectionOutcome.PROVISIONING:
        return response.conflict({ message: 'WhatsApp account is provisioning.' })
      case WhatsappConnectionOutcome.UNAVAILABLE:
        return response.serviceUnavailable({ message: 'Evolution is unavailable.' })
      case WhatsappConnectionOutcome.FAILED:
        return response.badGateway({ message: 'Evolution reconnect failed.' })
      default:
        return response.ok(
          await ctx.serialize.withoutWrapping(WhatsappConnectionResource.transform(result))
        )
    }
  }
}

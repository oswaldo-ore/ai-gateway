import { appUrl } from '#config/app'
import evolutionConfig from '#config/evolution'
import logger from '@adonisjs/core/services/logger'
import {
  WhatsappProviderContract,
  type ProvisionWhatsappInstance,
  type ProviderResult,
  type WhatsappOperationResult,
  type WhatsappQrResult,
  type WhatsappTextSendResult,
} from '../../application/contracts/whatsapp_provider.contract.js'
import { WhatsappConnectionOutcome } from '../../application/enums/whatsapp_connection_outcome.enum.js'
import { WhatsappProvisionOutcome } from '../../application/enums/whatsapp_provision_outcome.enum.js'
import { WhatsappSendOutcome } from '../../application/enums/whatsapp_send_outcome.enum.js'
import { EvolutionFailureCode } from '../enums/evolution_failure_code.enum.js'
import { EvolutionHttpMethod } from '../enums/evolution_http_method.enum.js'

export type EvolutionResult<T> = { ok: true; value: T } | { ok: false; code: EvolutionFailureCode }

export type EvolutionTransport = (input: URL, init: RequestInit) => Promise<Response>

const requestTimeoutMs = 10_000
const webhookEvents = ['MESSAGES_UPSERT', 'MESSAGES_UPDATE', 'CONNECTION_UPDATE'] as const
type EvolutionRequestBody =
  | { instanceName: string; integration: 'WHATSAPP-BAILEYS'; qrcode: false }
  | {
      webhook: {
        enabled: true
        url: string
        headers: { 'x-gateway-webhook-secret': string }
        byEvents: false
        base64: false
        events: typeof webhookEvents
      }
    }
  | { number: string; text: string }

export class EvolutionClient extends WhatsappProviderContract {
  constructor(
    private readonly transport: EvolutionTransport = (input, init) => fetch(input, init),
    private readonly config: typeof evolutionConfig = evolutionConfig
  ) {
    super()
  }

  isConfigured(): boolean {
    const { apiUrl, apiKey, webhookSecret } = this.config
    if (!apiUrl || !apiKey || !webhookSecret) {
      logger.error(
        'Evolution provisioning is unavailable because required configuration is missing'
      )
      return false
    }
    if (!this.parseBaseUrl(apiUrl)) {
      logger.error('Evolution API URL configuration is invalid')
      return false
    }
    if (!this.callbackUrl()) {
      logger.error('Evolution webhook callback URL configuration is invalid')
      return false
    }
    return true
  }

  async provision(input: ProvisionWhatsappInstance): Promise<ProviderResult> {
    if (!this.isConfigured()) return { kind: WhatsappProvisionOutcome.UNAVAILABLE }
    const creation = await this.request(
      'instance/create',
      EvolutionHttpMethod.POST,
      { instanceName: input.instanceName, integration: 'WHATSAPP-BAILEYS', qrcode: false },
      'create_instance',
      (response): Promise<unknown> => response.json()
    )
    if (!creation.ok)
      return {
        kind: this.isUnavailable(creation.code)
          ? WhatsappProvisionOutcome.UNAVAILABLE
          : WhatsappProvisionOutcome.FAILED,
      }
    const payload = creation.value
    if (!this.hasMatchingInstanceName(payload, input.instanceName)) {
      logger.error(
        { operation: 'create_instance' },
        'Evolution returned an invalid instance identity'
      )
      return { kind: WhatsappProvisionOutcome.FAILED }
    }
    const webhook = await this.configureWebhook(input.instanceName)
    return webhook.ok
      ? { kind: WhatsappProvisionOutcome.CREATED }
      : {
          kind: this.isUnavailable(webhook.code)
            ? WhatsappProvisionOutcome.UNAVAILABLE
            : WhatsappProvisionOutcome.FAILED,
        }
  }

  async requestQr(instanceName: string): Promise<WhatsappQrResult> {
    return this.connect(instanceName)
  }

  async reconnect(instanceName: string): Promise<WhatsappQrResult> {
    return this.connect(instanceName)
  }

  private async connect(instanceName: string): Promise<WhatsappQrResult> {
    const result = await this.request(
      `instance/connect/${encodeURIComponent(instanceName)}`,
      EvolutionHttpMethod.GET,
      undefined,
      'connect_instance',
      (response): Promise<unknown> => response.json()
    )
    if (!result.ok)
      return {
        outcome: this.isUnavailable(result.code)
          ? WhatsappConnectionOutcome.UNAVAILABLE
          : WhatsappConnectionOutcome.FAILED,
      }
    return this.parseQr(result.value)
  }

  async disconnect(instanceName: string): Promise<WhatsappOperationResult> {
    const result = await this.request(
      `instance/logout/${encodeURIComponent(instanceName)}`,
      EvolutionHttpMethod.DELETE,
      undefined,
      'logout_instance',
      (response): Promise<unknown> => response.json()
    )
    if (!result.ok)
      return {
        outcome: this.isUnavailable(result.code)
          ? WhatsappConnectionOutcome.UNAVAILABLE
          : WhatsappConnectionOutcome.FAILED,
      }
    return {
      outcome: this.isSuccessfulLogout(result.value)
        ? WhatsappConnectionOutcome.SUCCESS
        : WhatsappConnectionOutcome.FAILED,
    }
  }

  async sendText(
    instanceName: string,
    number: string,
    text: string
  ): Promise<WhatsappTextSendResult> {
    const result = await this.request(
      `message/sendText/${encodeURIComponent(instanceName)}`,
      EvolutionHttpMethod.POST,
      { number, text },
      'send_text',
      (response): Promise<unknown> => response.json()
    )
    if (!result.ok) {
      switch (result.code) {
        case EvolutionFailureCode.UNAVAILABLE:
        case EvolutionFailureCode.INVALID_CONFIGURATION:
          return { outcome: WhatsappSendOutcome.UNAVAILABLE }
        case EvolutionFailureCode.AUTHENTICATION_REJECTED:
        case EvolutionFailureCode.INSTANCE_NOT_FOUND:
          return { outcome: WhatsappSendOutcome.FAILED }
        default:
          return { outcome: WhatsappSendOutcome.UNCERTAIN }
      }
    }
    const providerMessageId = this.providerMessageId(result.value)
    if (!providerMessageId) {
      logger.error({ operation: 'send_text' }, 'Evolution returned an invalid send response')
      return { outcome: WhatsappSendOutcome.UNCERTAIN }
    }
    return { outcome: WhatsappSendOutcome.SENT, providerMessageId }
  }

  private parseQr(value: unknown): WhatsappQrResult {
    if (typeof value !== 'object' || value === null)
      return { outcome: WhatsappConnectionOutcome.FAILED }
    if ('error' in value && value.error === true)
      return { outcome: WhatsappConnectionOutcome.FAILED }
    const instance = 'instance' in value ? value.instance : undefined
    if (typeof instance !== 'object' || instance === null) return this.qrFields(value)
    if (
      ('state' in instance && instance.state === 'open') ||
      ('status' in instance && instance.status === 'open')
    )
      return { outcome: WhatsappConnectionOutcome.ALREADY_OPEN }
    if ('qrcode' in instance && typeof instance.qrcode === 'object' && instance.qrcode !== null)
      return this.qrFields(instance.qrcode)
    return { outcome: WhatsappConnectionOutcome.PENDING }
  }

  private qrFields(value: object): WhatsappQrResult {
    const fields: { code?: string; base64?: string; count?: number; pairingCode?: string } = {}
    if ('code' in value && typeof value.code === 'string') fields.code = value.code
    if ('base64' in value && typeof value.base64 === 'string') fields.base64 = value.base64
    if ('count' in value && typeof value.count === 'number') fields.count = value.count
    if ('pairingCode' in value && typeof value.pairingCode === 'string')
      fields.pairingCode = value.pairingCode
    if (fields.code || fields.base64 || fields.pairingCode)
      return { outcome: WhatsappConnectionOutcome.QR_AVAILABLE, qr: fields }
    return {
      outcome: WhatsappConnectionOutcome.PENDING,
      ...(Object.keys(fields).length ? { qr: fields } : {}),
    }
  }

  private isSuccessfulLogout(value: unknown): boolean {
    if (typeof value !== 'object' || value === null || !('response' in value)) return false
    const response = value.response
    return (
      'error' in value &&
      value.error === false &&
      'status' in value &&
      value.status === 'SUCCESS' &&
      typeof response === 'object' &&
      response !== null &&
      'message' in response &&
      response.message === 'Instance logged out'
    )
  }

  private hasMatchingInstanceName(value: unknown, expected: string): boolean {
    if (typeof value !== 'object' || value === null || !('instance' in value)) return false
    const instance = value.instance
    return (
      typeof instance === 'object' &&
      instance !== null &&
      'instanceName' in instance &&
      instance.instanceName === expected
    )
  }

  private providerMessageId(value: unknown): string | undefined {
    if (typeof value !== 'object' || value === null || !('key' in value)) return undefined
    const key = value.key
    if (typeof key !== 'object' || key === null || !('id' in key)) return undefined
    return typeof key.id === 'string' &&
      key.id.length > 0 &&
      key.id.length <= 255 &&
      key.id.trim() === key.id
      ? key.id
      : undefined
  }

  async configureWebhook(instanceName: string): Promise<EvolutionResult<void>> {
    const { apiUrl, apiKey, webhookSecret } = this.config
    if (!instanceName.trim() || !apiUrl || !apiKey || !webhookSecret) {
      logger.error('Evolution webhook provisioning prerequisites are invalid')
      return { ok: false, code: EvolutionFailureCode.UNAVAILABLE }
    }

    const callbackUrl = this.callbackUrl()
    if (!callbackUrl) {
      logger.error('Evolution webhook callback URL configuration is invalid')
      return { ok: false, code: EvolutionFailureCode.INVALID_CONFIGURATION }
    }

    return this.request(
      `webhook/set/${encodeURIComponent(instanceName)}`,
      EvolutionHttpMethod.POST,
      {
        webhook: {
          enabled: true,
          url: callbackUrl.href,
          headers: { 'x-gateway-webhook-secret': webhookSecret },
          byEvents: false,
          base64: false,
          events: webhookEvents,
        },
      },
      'configure_webhook',
      async (response) => {
        await this.consume(response)
        return undefined
      }
    )
  }

  private parseBaseUrl(value: string): URL | undefined {
    try {
      const parsed = new URL(value)
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname
        ? parsed
        : undefined
    } catch {
      return undefined
    }
  }

  private callbackUrl(): URL | undefined {
    try {
      const callbackUrl = new URL(appUrl)
      if (!['http:', 'https:'].includes(callbackUrl.protocol) || !callbackUrl.hostname)
        return undefined
      callbackUrl.pathname = `${callbackUrl.pathname.replace(/\/+$/, '')}/api/v1/webhooks/evolution`
      callbackUrl.search = ''
      callbackUrl.hash = ''
      return callbackUrl
    } catch {
      return undefined
    }
  }

  private async request<T>(
    path: string,
    method: EvolutionHttpMethod,
    body: EvolutionRequestBody | undefined,
    operationName: string,
    parse: (response: Response) => Promise<T>
  ): Promise<EvolutionResult<T>> {
    const { apiUrl, apiKey } = this.config
    if (!apiUrl || !apiKey) {
      logger.error('Evolution is not configured')
      return { ok: false, code: EvolutionFailureCode.UNAVAILABLE }
    }

    const baseUrl = this.parseBaseUrl(apiUrl)
    if (!baseUrl) {
      logger.error('Evolution API URL configuration is invalid')
      return { ok: false, code: EvolutionFailureCode.INVALID_CONFIGURATION }
    }

    const endpoint = new URL(baseUrl.href)
    endpoint.pathname = `${endpoint.pathname.replace(/\/+$/, '')}/${path}`
    endpoint.search = ''
    endpoint.hash = ''

    try {
      const response = await this.transport(endpoint, {
        method,
        headers: { 'apikey': apiKey, 'content-type': 'application/json' },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(requestTimeoutMs),
        redirect: 'error',
      })
      if (response.status >= 300 && response.status < 400) {
        await this.consume(response)
        logger.error({ operation: operationName, status: response.status }, 'Evolution redirected')
        return { ok: false, code: EvolutionFailureCode.PROVIDER_REJECTED }
      }
      if (response.status === 401 || response.status === 404) {
        await this.consume(response)
        logger.error(
          { operation: operationName, status: response.status },
          'Evolution rejected the authenticated instance request'
        )
        return {
          ok: false,
          code:
            response.status === 401
              ? EvolutionFailureCode.AUTHENTICATION_REJECTED
              : EvolutionFailureCode.INSTANCE_NOT_FOUND,
        }
      }
      if (!response.ok) {
        await this.consume(response)
        logger.error(
          { operation: operationName, status: response.status },
          'Evolution provider request failed'
        )
        return { ok: false, code: EvolutionFailureCode.PROVIDER_REJECTED }
      }
      try {
        return { ok: true, value: await parse(response) }
      } catch {
        logger.error(
          { operation: operationName },
          'Evolution provider response could not be parsed'
        )
        return { ok: false, code: EvolutionFailureCode.PROVIDER_REJECTED }
      }
    } catch {
      logger.error({ operation: operationName }, 'Evolution provider request failed')
      return { ok: false, code: EvolutionFailureCode.REQUEST_FAILED }
    }
  }

  private isUnavailable(code: EvolutionFailureCode): boolean {
    return (
      code === EvolutionFailureCode.UNAVAILABLE ||
      code === EvolutionFailureCode.INVALID_CONFIGURATION
    )
  }

  private async consume(response: Response): Promise<void> {
    try {
      await response.body?.cancel()
    } catch {
      // Body cleanup must not change the provider response classification.
    }
  }
}

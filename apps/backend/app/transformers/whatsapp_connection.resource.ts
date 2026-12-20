import { BaseTransformer } from '@adonisjs/core/transformers'
import type { RequestWhatsappQrResult } from '../../src/modules/channels/application/dtos/whatsapp_connection.dto.js'

export default class WhatsappConnectionResource extends BaseTransformer<RequestWhatsappQrResult> {
  toObject() {
    const { outcome, qr } = this.resource
    if (!qr) return { outcome }

    return {
      outcome,
      qr: {
        code: qr.code || undefined,
        base64: qr.base64 || undefined,
        count: qr.count,
        pairingCode: qr.pairingCode || undefined,
      },
    }
  }
}

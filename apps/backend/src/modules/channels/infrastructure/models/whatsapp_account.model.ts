import { WhatsappAccountSchema } from '#database/schema'

export default class WhatsappAccount extends WhatsappAccountSchema {
  static table = 'whatsapp_accounts'
}

import { ConfirmationReplyIntent } from '../enums/confirmation_reply_intent.enum.js'

const affirmativeReplies: ReadonlySet<string> = new Set([
  '/confirmar',
  'sí',
  'si',
  'sí confirmo',
  'si confirmo',
  'confirmo',
  'acepto',
  'autorizo',
  'apruebo',
  'de acuerdo',
])
const negativeReplies: ReadonlySet<string> = new Set([
  '/cancelar',
  'no',
  'no gracias',
  'no confirmo',
  'no autorizo',
  'no quiero',
  'cancelo',
  'cancela',
  'rechazo',
  'cancelar',
])
const ambiguousReply =
  /\b(?:sí|si|confirm\w*|acept\w*|autoriz\w*|aprue\w*|no|cancel\w*|rechaz\w*|ok|vale|bueno|dale|perfecto|quizás|quizas|tal vez)\b/u

export class ConfirmationReplyClassifierHelper {
  private constructor() {}

  static classify(text: string): ConfirmationReplyIntent {
    const normalized = text
      .normalize('NFC')
      .trim()
      .toLocaleLowerCase('es')
      .replace(/[,.!¡¿?]+/gu, ' ')
      .replace(/\s+/gu, ' ')
      .trim()
    if (affirmativeReplies.has(normalized)) return ConfirmationReplyIntent.AFFIRM
    if (negativeReplies.has(normalized)) return ConfirmationReplyIntent.REJECT
    return ambiguousReply.test(normalized)
      ? ConfirmationReplyIntent.AMBIGUOUS
      : ConfirmationReplyIntent.CHANGED_INTENT
  }

  static isStaleConfirmationReply(text: string, hasQuotedMessage: boolean): boolean {
    const intent = this.classify(text)
    return (
      intent === ConfirmationReplyIntent.AFFIRM ||
      intent === ConfirmationReplyIntent.REJECT ||
      (hasQuotedMessage && intent === ConfirmationReplyIntent.AMBIGUOUS)
    )
  }
}

import { test } from '@japa/runner'
import { ConfirmationReplyIntent } from '../../../src/modules/messaging/application/enums/confirmation_reply_intent.enum.js'
import { ConfirmationReplyClassifierHelper } from '../../../src/modules/messaging/application/helpers/confirmation_reply_classifier.helper.js'

test('classifies the existing Spanish affirmative and rejection vocabulary after normalization', ({
  assert,
}) => {
  for (const text of ['Sí, confirmo!', 'SI CONFIRMO', 'acepto', '/confirmar', 'de acuerdo']) {
    assert.equal(ConfirmationReplyClassifierHelper.classify(text), ConfirmationReplyIntent.AFFIRM)
  }
  for (const text of ['No, gracias', 'NO AUTORIZO', 'rechazo', '/cancelar']) {
    assert.equal(ConfirmationReplyClassifierHelper.classify(text), ConfirmationReplyIntent.REJECT)
  }
})

test('distinguishes ambiguous replies from changed intent', ({ assert }) => {
  for (const text of ['Tal vez sí', 'ok, bueno', 'quizás después']) {
    assert.equal(
      ConfirmationReplyClassifierHelper.classify(text),
      ConfirmationReplyIntent.AMBIGUOUS
    )
  }
  for (const text of ['Tengo otra pregunta', 'envía el reporte', '']) {
    assert.equal(
      ConfirmationReplyClassifierHelper.classify(text),
      ConfirmationReplyIntent.CHANGED_INTENT
    )
  }
})

test('preserves stale-confirmation policy for quote presence', ({ assert }) => {
  assert.isTrue(ConfirmationReplyClassifierHelper.isStaleConfirmationReply('/confirmar', false))
  assert.isTrue(ConfirmationReplyClassifierHelper.isStaleConfirmationReply('No, gracias', false))
  assert.isTrue(ConfirmationReplyClassifierHelper.isStaleConfirmationReply('Tal vez sí', true))
  assert.isFalse(ConfirmationReplyClassifierHelper.isStaleConfirmationReply('Tal vez sí', false))
  assert.isFalse(
    ConfirmationReplyClassifierHelper.isStaleConfirmationReply('Tengo otra pregunta', true)
  )
})

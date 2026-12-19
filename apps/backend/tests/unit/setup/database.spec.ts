import { test } from '@japa/runner'
import { assertTestDatabase } from '../../bootstrap.js'

test('accepts only the dedicated test database', ({ assert }) => {
  assert.doesNotThrow(() => assertTestDatabase('test', 'ai_gateway_test'))
})

test('rejects unsafe database names and environments', ({ assert }) => {
  for (const database of ['ai_gateway', 'postgres', '', 'ai_gateway_test_other']) {
    assert.throws(() => assertTestDatabase('test', database), /Japa requires/)
  }
  assert.throws(() => assertTestDatabase('production', 'ai_gateway_test'), /Japa requires/)
})

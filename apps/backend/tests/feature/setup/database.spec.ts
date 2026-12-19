import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'

test('uses the dedicated PostgreSQL test database', async ({ assert }) => {
  const result = await db.rawQuery('select current_database() as database')
  assert.equal(result.rows[0].database, 'ai_gateway_test')
})

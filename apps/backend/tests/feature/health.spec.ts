import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'

test('reports readiness when the database responds', async ({ client }) => {
  const response = await client.get('/health')
  response.assertStatus(200)
  response.assertBody({ status: 'ok' })
})

test('reports unavailability when PostgreSQL cannot be reached', async ({ client }) => {
  const { manager, primaryConnectionName } = db
  const originalConfig = db.config.connections[primaryConnectionName]

  manager.patch(primaryConnectionName, {
    client: 'pg',
    connection: { host: '127.0.0.1', port: 1 },
    pool: { acquireTimeoutMillis: 500 },
  })

  try {
    const response = await client.get('/health')
    response.assertStatus(503)
    response.assertBody({ status: 'unavailable' })
  } finally {
    await manager.release(primaryConnectionName)
    manager.add(primaryConnectionName, originalConfig)
  }
})

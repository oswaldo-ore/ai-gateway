import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { createFixture } from './server.ts'
import type { AddressInfo } from 'node:net'

test('native MCP discovery and note lifecycle', async () => {
  const http = createFixture()
  await new Promise<void>(resolve => http.listen(0, '127.0.0.1', resolve))
  const client = new Client({ name: 'fixture-test', version: '1.0.0' })
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${(http.address() as AddressInfo).port}/mcp`)))
    const { tools } = await client.listTools()
    assert.equal(tools.length, 5)
    const call = async (name: string, args: Record<string, unknown> = {}) => {
      const response = await client.callTool({ name, arguments: args })
      assert.notEqual(response.isError, true)
      const content = response.content as Array<{ type: string; text: string }>
      return JSON.parse(content[0].text)
    }
    assert.deepEqual(await call('calculate_sum', { a: 2, b: 3 }), { sum: 5 })
    const note = await call('create_note', { text: 'fixture note' })
    assert.deepEqual(await call('list_notes'), [note])
    await call('delete_note', { id: note.id })
    assert.deepEqual(await call('list_notes'), [])
  } finally {
    await client.close()
    http.closeAllConnections()
    await new Promise<void>(resolve => http.close(() => resolve()))
  }
})

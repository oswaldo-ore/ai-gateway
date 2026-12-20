import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'

export function createFixture() {
  const notes = new Map<string, string>()
  const result = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] })
  return createServer(async (req, res) => {
    if (req.url === '/health' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"status":"ok"}')
      return
    }
    if (req.url !== '/mcp') {
      res.writeHead(404).end()
      return
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Allow': 'POST' }).end()
      return
    }
    const server = new McpServer({ name: 'gateway-test-fixture', version: '1.0.0' })
    server.tool('get_current_time', 'Return current UTC time', {}, async () => result({ time: new Date().toISOString() }))
    server.tool('calculate_sum', 'Add two numbers', { a: z.number(), b: z.number() }, async ({ a, b }) => result({ sum: a + b }))
    server.tool('create_note', 'Create a synthetic note', { text: z.string().trim().min(1).max(500) }, async ({ text }) => {
      if (notes.size >= 1000) return { ...result({ error: 'Note limit reached' }), isError: true }
      const id = randomUUID()
      notes.set(id, text)
      return result({ id, text })
    })
    server.tool('list_notes', 'List synthetic notes', {}, async () => result([...notes].map(([id, text]) => ({ id, text }))))
    server.tool('delete_note', 'Delete a synthetic note by ID', { id: z.string().uuid() }, async ({ id }) => {
      const deleted = notes.delete(id)
      return deleted ? result({ id, deleted }) : { ...result({ error: 'Note not found' }), isError: true }
    })
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
    res.once('close', () => { void server.close().catch(console.error) })
    try {
      await server.connect(transport)
      await transport.handleRequest(req, res)
    } catch (error) {
      console.error(error)
      if (!res.headersSent) res.writeHead(500).end()
      else res.end()
    }
  })
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 3001)
  const host = process.env.HOST ?? '127.0.0.1'
  const http = createFixture()
  http.listen(port, host, () => console.log(`MCP fixture: http://${host}:${port}/mcp`))
}

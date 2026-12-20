# Standalone MCP test fixture

Development only. Requires Node.js 24 and npm. No Gateway, database, Gemini or Evolution dependency.

From repository root:

```powershell
cd fixtures/mcp-server
npm install
npm start
```

Endpoint: http://127.0.0.1:3001/mcp (Streamable HTTP, stateless).
Health: http://127.0.0.1:3001/health.
Run the native client smoke test with `npm test`.

Tools: get_current_time, calculate_sum, create_note, list_notes, delete_note.
Notes are synthetic, shared within this fixture process, and lost on restart.
No authentication: never expose publicly or use real data.

If Gateway runs in Docker, start the fixture with `$env:HOST='0.0.0.0'; npm start` and use http://host.docker.internal:3001/mcp on Docker Desktop. Restrict host firewall access to local development. The Gateway's native network safety policy must allow the destination; do not bypass it.

Gateway D05 requires a trusted public/protected declaration; unauthenticated tools alone do not satisfy it. This fixture does not alter Gateway's protection policy. Configure the trusted declaration using the actual F03 contract before testing execution.

Suggested prompt: You are a test assistant. Use the available tools to calculate sums and manage synthetic notes. Never claim a tool succeeded without its actual result.

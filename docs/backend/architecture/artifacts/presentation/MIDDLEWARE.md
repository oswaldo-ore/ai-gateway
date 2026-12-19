# MIDDLEWARE

## Quick Contract
- Responsibility: Verify transport identity; no business orchestration.
- Location: `apps/backend/app/middleware`.
- Naming: `auth.middleware.ts` / `AuthMiddleware`.

## Responsibility
Verify transport identity and establish trusted request context. No business orchestration.

## Location
`apps/backend/app/middleware`.

## Naming Convention
- File: `{functional_name}.middleware.ts` using snake_case.
- Export: PascalCase name plus `Middleware`.

## Rules
Use native Adonis middleware lifecycle and types. Reject unauthenticated or untrusted requests before controller dispatch. Never derive trusted identity from caller-controlled body or query values. Keep business authorization and use-case orchestration in Application.

## Example

```ts
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class AuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    await ctx.auth.authenticate()
    return next()
  }
}
```

## Anti-pattern

```ts
const actor = ctx.request.input('actorId') // untrusted
```

## Testing
Test unauthorized rejection, successful trusted context establishment and isolation between requests through Feature tests. See [TEST](../testing/TEST.md).

# MIDDLEWARE

## Quick Contract
- Responsibility: Verify transport identity; no business orchestration.
- Location: apps/backend/app/middleware
- Naming: auth_middleware.ts / AuthMiddleware

## Responsibility
Verify transport identity; no business orchestration.

## Location
`apps/backend/app/middleware`

## Naming Convention
auth_middleware.ts / AuthMiddleware

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Verify transport identity; no business orchestration.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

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
Test 401 and trusted context. Native user auth example, not delegated project auth.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

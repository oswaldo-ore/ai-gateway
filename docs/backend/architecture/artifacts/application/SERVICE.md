# SERVICE

## Quick Contract
- Responsibility: A cohesive, reusable application capability that is not itself a use case; Actions remain the entry point for use-case policy and orchestration.
- Location: `apps/backend/src/modules/{module}/application/services`.
- Naming: `request_budget.service.ts` / `RequestBudgetService`.
- Dependencies: Explicitly typed constructor dependencies; native Adonis `@inject()` only when container resolution is needed and verified.
- Testing: Focus through consuming Action/use-case tests; add focused coverage only for complex or risky behavior.

## Responsibility
A Service owns a cohesive application capability reused by Actions or a well-defined application flow. It does not replace an Action, become a generic manager, or merely move a long method elsewhere. Use private methods for behavior intrinsic to one Action; extract a Service only when its responsibility is independently meaningful and reusable.

## Location
`apps/backend/src/modules/{module}/application/services`. Shared services belong under `src/shared/application/services` only when genuinely module-independent.

## Naming Convention
- File: `{functional_name}.service.ts` using snake_case.
- Class: PascalCase functional name plus `Service`.
- Keep each independent Service in its own file.

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [dependency injection](../../DEPENDENCY_INJECTION.md). A Service may use native Adonis `@inject()` for concrete dependencies when automatic container resolution is justified. The MVP concrete repository exception is specifically for Actions; do not use it to introduce persistence, Lucid, or ORM dependencies into Services.

## Rules
- Give the Service one cohesive capability and an explicit typed API.
- Keep it within Application boundaries: it may use Domain, neutral contracts, permitted standalone VineJS where appropriate, and native DI; it does not use HTTP, runtime Lucid/ORM operations, container lookups, or provider SDKs. Type-only model references are not ORM operations; external contracts remain ORM-neutral.
- Keep authorization, transaction ownership, idempotency, and recovery policy with the coordinating Action.
- Use an Action for each independent use case. An Action may delegate a genuinely reusable application capability to a Service.
- Keep DTOs, contracts, enums, and other independent artifacts in their own files. Reuse existing types; do not redeclare equivalent types inside a Service.
- Do not extract solely to satisfy line-count thresholds or conceal complexity. Apply [Action decomposition rules](ACTION.md#responsibility-and-complexity).

## Forbidden
- Do not use a Service as a replacement for an Action, generic manager, god object, workflow dumping ground, or pass-through wrapper.
- Do not put HTTP, transport, persistence, runtime Lucid/model operations, external SDK, or I/O mechanics in an Application Service.
- Do not move sequencing, transaction boundaries, authorization, or business ownership out of the coordinating Action merely to split code.

## Testing
Test observable Service behavior through consuming use cases by default. Add focused tests only where the capability is complex or risky and coverage through its consumers is insufficient. Do not test private methods directly or create a test suite for a trivial delegation. See [Testing Strategy](../../TESTING_STRATEGY.md).

## Example
Illustrative pure application capability; not an implemented feature.

```ts
// Separate artifact: request_budget.dto.ts
export type BudgetDecisionDto = Readonly<{
  accepted: boolean
  remaining: number
}>
```

```ts
// request_budget.service.ts
import type { BudgetDecisionDto } from '../dtos/request_budget.dto.js'

export class RequestBudgetService {
  evaluate(limit: number, alreadyUsed: number, requested: number): BudgetDecisionDto {
    if (![limit, alreadyUsed, requested].every(Number.isSafeInteger)) {
      throw new RangeError('Budget values must be safe integers')
    }
    if (limit < 0 || alreadyUsed < 0 || requested < 0) {
      throw new RangeError('Budget values must be non-negative')
    }

    const remaining = Math.max(0, limit - alreadyUsed)
    return { accepted: requested <= remaining, remaining }
  }
}
```

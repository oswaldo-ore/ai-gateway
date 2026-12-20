# HELPER

## Quick Contract
- Responsibility: Small, cohesive, deterministic pure static method(s) supporting an owning artifact.
- Location: `apps/backend/src/modules/{module}/application/helpers`; shared only when genuinely cross-module.
- Naming: `message_fingerprint.helper.ts` / `MessageFingerprintHelper`.
- Dependencies: None; no DI, mutable shared state, I/O, or SDKs.
- Testing: Test through the owning artifact; add focused tests only for non-trivial pure behavior.

## Responsibility
A Helper is a class exposing cohesive pure static methods that do not independently own a use case or application capability. Prefer a private method in the owning class when behavior is intrinsic to that class; use private static methods only inside a Helper when they support its public static operation. A helper must not be created merely to split a long method, evade responsibility rules, or collect unrelated utilities.

## Location
Prefer a private method in the artifact that owns the behavior. If independent reuse is justified, place the helper under `apps/backend/src/modules/{module}/application/helpers`; use `apps/backend/src/shared/application/helpers` only when the behavior is genuinely cross-module and neutral. Do not create empty directories.

## Naming Convention
- File: `{functional_name}.helper.ts` using snake_case.
- Export: PascalCase functional name plus `Helper`.
- Methods: descriptive static methods; no public constructor or instances.
- One cohesive helper responsibility per file.

## Dependencies
No injected dependencies or instantiation. Helper static methods are pure functions over explicitly typed inputs and outputs. A Helper may import existing types using type-only imports and immutable constants needed for its calculation. It must not import framework services, repositories, models, clients, adapters, or SDKs.

## Rules
- Keep behavior deterministic, side-effect-free, and independent of time, environment, and external state. Never mutate shared or caller-owned state.
- Use concrete input and output types; reuse existing DTOs/types rather than redefining them.
- Keep enum metadata functions in the owning enum namespace, and DTO schemas/messages in their DTO declaration; native framework-required functions and schemas remain with their framework-required artifact.
- Keep configuration in the established configuration artifact and do not use a helper as a configuration registry.
- Prefer a private method for behavior intrinsic to an Action, Service, repository, or other class. Static methods are the Helper's public API; private static methods may decompose that API internally.
- If behavior grows into an independently meaningful/reusable application capability, evaluate the [Service](SERVICE.md) contract; if it is an independent use case, use an [Action](ACTION.md).

## Forbidden
- No instantiation, DI, I/O, mutation of shared or caller-owned state, hidden caching, clock/random access, framework or provider SDK calls, repositories, transport handling, business rules, or authorization.
- No generic dumping-ground utility modules, generic complexity wrappers, or pass-through functions with no meaningful behavior.
- No inline duplicate DTO, enum, contract, configuration, or other independent artifact declarations.
- Do not extract code merely to meet line-count thresholds or conceal an oversized/cohesion-poor owner.

## Testing
Verify helper behavior through its owning artifact. Add focused tests only for complex or risky pure transformations not adequately exercised by consumers. Do not test private methods directly or create redundant suites for trivial helpers. See [Testing Strategy](../../TESTING_STRATEGY.md).

## Example
Illustrative canonicalization and comparison using primitive inputs and an immutable primitive output:

```ts
export class MessageFingerprintHelper {
  static compare(left: string, right: string): boolean {
    return this.canonicalize(left) === this.canonicalize(right)
  }

  private static canonicalize(value: string): string {
    const normalized = value.normalize('NFC').trim().replace(/\s+/gu, ' ')
    return normalized.toLocaleLowerCase('en')
  }
}
```

Do not name generic collections `utils.ts`, `helpers.ts`, `common.helper.ts`, or `general.helper.ts`. Prefer an existing language/framework utility when it fits; otherwise use a specific, responsibility-revealing Helper name.

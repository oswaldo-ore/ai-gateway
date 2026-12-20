# RESOURCE (native Transformer)

## Quick Contract
- Responsibility: Allowlist public output; no queries or lazy loads.
- Location: `apps/backend/app/transformers`.
- Naming: `project.resource.ts` / `ProjectResource`.

## Responsibility
A Resource is a native Adonis Transformer that allowlists public output when needed. It does not query, lazy-load or perform application work. Avoid implicit serialization of sensitive models; do not add Resources or intermediate DTOs when explicit safe mapping already satisfies the response contract.

## Location
`apps/backend/app/transformers`.

## Naming Convention
- File: `{singular_resource}.resource.ts` using snake_case.
- Export: PascalCase singular resource name plus `Resource`.

## Rules
Use native `BaseTransformer`. Keep output fields explicit and never spread an entire model or DTO. Preserve the stable machine value of enums; include a label only when the response contract requires presentation metadata. See [ENUM](../domain/ENUM.md).

## Example

```ts
import { BaseTransformer } from '@adonisjs/core/transformers'
import type { ProjectDto } from '../../src/modules/projects/application/dtos/project.dto.js'

export default class ProjectResource extends BaseTransformer<ProjectDto> {
  toObject() {
    return { id: this.resource.id, name: this.resource.name }
  }
}
```

## Anti-pattern

```ts
return { ...this.resource } // potential secret exposure
```

## Testing
Assert the exact serialized response through Feature tests. See [TEST](../testing/TEST.md) for Japa examples. Verify installed APIs before implementation.

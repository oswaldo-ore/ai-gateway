# RESOURCE (native Transformer)

## Quick Contract
- Responsibility: Allowlist public output; no queries or lazy loads.
- Location: apps/backend/app/transformers
- Naming: project.resource.ts / ProjectResource

## Responsibility
Allowlist public output; no queries or lazy loads.

## Location
`apps/backend/app/transformers`

## Naming Convention
project.resource.ts / ProjectResource

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Allowlist public output; no queries or lazy loads.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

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
Assert exact serialized response.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).

Use `project.resource.ts` / `ProjectResource` with native BaseTransformer. No custom serializer framework. Preserve native discovery if required.

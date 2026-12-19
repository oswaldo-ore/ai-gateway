# DTO

## Quick Contract
- Responsibility: Readonly neutral data; explicit mapping; no transport types.
- Location: apps/backend/src/modules/{module}/application/dtos
- Naming: create_project_dto.ts / CreateProjectDto

## Responsibility
Readonly neutral data; explicit mapping; no transport types.

## Location
`apps/backend/src/modules/{module}/application/dtos`

## Naming Convention
create_project_dto.ts / CreateProjectDto

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Readonly neutral data; explicit mapping; no transport types.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Mandatory DTO contract
Structured Action inputs are concrete DTO classes, not interfaces or type aliases. Use a private constructor, readonly fields, a private nominal member, and a static async from() factory. The factory is the sole execution point for the independent application schema and constructs the DTO from normalized data. Use unknown only at this explicit raw-input validation boundary, never for Action signatures or DTO fields. This exception is intentional: untrusted input cannot honestly be typed as validated data. No unsafe casts, BaseDto, ORM, HTTP or provider SDK dependencies. Keep trusted identity separate from user-controlled input. Reuse an existing validated instance; serialized data must be reconstructed at ingress. Readonly is shallow; protect nested data where needed.

## Example
Illustrative target code, not compiled.
```ts
import type { Infer } from '@vinejs/vine/types'
import { createProjectValidator } from '../validators/create_project_validator.js'

export class CreateProjectDto {
  private constructor(
    private readonly data: Readonly<Infer<typeof createProjectValidator>>,
  ) {}

  get name(): string {
    return this.data.name
  }

  static async from(input: unknown): Promise<CreateProjectDto> {
    const data = await createProjectValidator.validate(input)
    return new CreateProjectDto(Object.freeze(data))
  }
}
```
The private data member prevents structural assignment of plain objects; the factory validates once. Do not bypass it with assertions. Explicitly map DTO fields when persisting or serializing; do not spread class instances.

Output and internal result DTOs that do not represent validated Action inputs may remain explicit Readonly type aliases, in separate files:
```ts
export type ProjectDto = Readonly<{ id: number; name: string }>
```

## Testing
Cover normalization, meaningful rejection and custom messages through focused Unit or Feature tests without duplicating schema assertions. Every Action test constructs its input through the DTO factory.

## Naming and file boundaries
One DTO per file, camelCase fields, PascalCase class, snake_case filename. No inline DTO declarations in Actions, Controllers, Jobs or repositories. See [APPLICATION_VALIDATOR](APPLICATION_VALIDATOR.md).

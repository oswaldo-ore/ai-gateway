# TEST

## Quick Contract
- Responsibility: Japa; isolated database; synthetic fixtures; no live providers.
- Location: apps/backend/tests/unit or tests/feature
- Naming: create_project.action.spec.ts

## Responsibility
Japa; isolated database; synthetic fixtures; no live providers.

## Location
`apps/backend/tests/unit or tests/feature`

## Naming Convention
create_project.action.spec.ts

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Japa; isolated database; synthetic fixtures; no live providers.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import { test } from '@japa/runner'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
test('creates project through repository', async ({ assert }) => {
  const action = new CreateProjectAction({
    async create(dto) { return { id: 1, name: dto.name } },
  })
  assert.deepEqual(await action.execute(await CreateProjectDto.from({ name: 'Demo' })), { id: 1, name: 'Demo' })
})
```

## Anti-pattern

```ts
assert.isTrue(true) // no behavior exercised
```

## Testing
Feature example: POST /api/v1/projects without credentials must return 401; register authorized route first.
See [testing strategy](../../TESTING_STRATEGY.md) for coverage policy. Verify installed APIs before implementation.

## Required coverage
Unit: one dedicated spec per Action, with happy path and relevant edge/failure cases. Feature: specs grouped by feature, not by artifact. Use tests/unit/{module}/{action_name}.spec.ts and tests/feature/{module}/{feature_name}.spec.ts. Existing suite conventions take precedence. No new tests for behavior-preserving minor changes, except newly introduced Actions. See [testing strategy](../../TESTING_STRATEGY.md).

## Unit example: failure propagation
Illustrative companion to the happy-path example above; adapt to the actual contract and error policy.
```ts
test('propagates a persistence failure', async ({ assert }) => {
  const failure = new Error('Persistence unavailable')
  const action = new CreateProjectAction({
    async create() { throw failure },
  })
  const dto = await CreateProjectDto.from({ name: 'Demo' })
  await assert.rejects(() => action.execute(dto), 'Persistence unavailable')
})
```
Feature examples should verify observable outcomes, such as authorized creation and persisted data, rejected unauthorized requests, and isolation where applicable. Do not repeat every unit assertion through HTTP. Examples are not compiled.

## Feature example
`tests/feature/projects/create_project.spec.ts` — illustrative; assumes the API client plugin, protected route, isolated database and authorized fixtures are configured.
```ts
import { test } from '@japa/runner'

test('rejects unauthenticated project creation', async ({ client }) => {
  const response = await client.post('/api/v1/projects').json({ name: 'Demo' })
  response.assertStatus(401)
})
```
Add authorized creation, persisted result and invalid input scenarios using the actual authentication fixtures and database setup once implemented. Do not invent credentials or weaken authorization. This example has not been executed.

Concrete repositories are injected directly. Structural doubles in the examples apply only when the concrete class is structurally compatible; otherwise use typed mocks or native container swaps and restore them after each test. No repository contract or unsafe cast solely for testing.

Use typed doubles of concrete repositories or verified native container swaps; no abstract repository solely for testing. Restore swaps after tests.

# TESTING STRATEGY

## Example

```ts
import { test } from '@japa/runner'
test('rejects anonymous creation', async ({ client }) => {
  const response = await client.post('/api/v1/projects').json({ name: 'Demo' })
  response.assertStatus(401)
})
```
Illustrative route, not implemented. See [TEST](artifacts/testing/TEST.md).

Examples describe target architecture, not authorization to implement or evidence of tested code.

## Action decomposition checks
Test each extracted Action independently using fake dependencies. Test the coordinator for ordering, argument mapping, error short-circuiting and preservation of authorization, transaction and idempotency boundaries. Review execute() over 40 lines, Actions over 100 lines, and require justification or decomposition over 200 lines. These thresholds trigger review; do not fragment cohesive code solely to satisfy line counts.

## MVP testing policy
- Use Japa Unit (tests/unit) and Feature (custom-named Japa suite, tests/feature). Do not introduce additional suites for the MVP without a demonstrated need.
- Unit tests primarily cover Actions. Every new Action, including extracted and coordinating Actions, MUST have its own Unit spec for the happy path and relevant rule, edge and failure cases. Test observable `execute()` results and effects using fake dependencies. Do not test private methods directly or invent impossible cases.
- Feature tests cover complete use-case flows and their meaningful success, failure and security scenarios. Exercise the actual entry point (HTTP Controller, CLI, or other presentation boundary), principal Action, concrete Repositories and real persistence as applicable. Use isolated PostgreSQL for persistence and fake external services.
- Do not add Unit specs or standalone suites dedicated to Repository methods. Verify persistence, transactions and rollback, constraints, concurrency and tenant isolation through the Feature tests of their consuming use cases, alongside applicable authorization, idempotency and recovery checks.
- For other supporting artifacts, including [Services](artifacts/application/SERVICE.md) and [Helpers](artifacts/application/HELPER.md), add focused tests only when complex or risky behavior is not adequately covered by the consuming use case.
- Renames, documentation, file moves and behavior-preserving refactors do not require new tests; run relevant existing checks. A newly extracted Action still requires its own Unit coverage. Functional changes update affected tests; reproducible bug fixes require regression coverage.
- Do not duplicate assertions across layers without a distinct purpose, chase coverage percentages or weaken assertions to pass.
- Use synthetic fixtures, isolated databases, deterministic fakes and no unexpected external network calls. Live/E2E checks require explicit authorization.
- Run targeted checks per task and broader regression checks before phase acceptance. Orchestrator verifies meaningful coverage and rejects redundant or empty tests.

## Validation coverage
Cover the Action's input DTO normalization, invalid input and relevant custom messages in that Action's Unit spec. Construct DTOs through `from()` and test validation at that boundary; pass only validated values to `execute()`. Feature tests verify observable rejection and absence of side effects; do not duplicate every schema assertion or create standalone DTO suites for use-case input.

## Search coverage
Cover search DTO defaults, allowed criteria and invalid input in the search Action's Unit spec. Verify actual filtering (including `false` and `0` where relevant), registered sorting, stable ties, pagination metadata, unpaginated overflow and scoped `OR` conditions through Feature tests of the consuming search flows. Cover shared behavior once and verify unsupported registrations fail closed.

For Action Unit tests use typed structural doubles where compatible or native container swaps/mocks of concrete repositories. Restore swaps after each test; never introduce production repository contracts or unsafe casts solely for testing. Verify the installed mocking APIs.

## Mandatory compatibility checkpoint
Follow the Agent execution gate in [NAMING_CONVENTIONS](NAMING_CONVENTIONS.md). Do not mark compatibility or documentation consistency complete without evidence.

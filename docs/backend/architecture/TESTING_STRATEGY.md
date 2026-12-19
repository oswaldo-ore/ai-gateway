# TESTING STRATEGY

## Rules
Japa unit/feature; register additional suites before use. Isolated PostgreSQL after migration; synthetic fixtures; block unexpected network; test tenant isolation, rollback, timeout, duplicates and authorization. Live tests require approval.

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
- Every new Action MUST have its own Unit test coverage: happy path and relevant edge/failure cases. Test observable execute() results, meaningful effects and failure propagation using fake dependencies. Do not test private methods directly or invent impossible cases. Extracted and coordinating Actions follow the same rule.
- Every new feature MUST have Feature coverage for its meaningful success, failure and security scenarios. Exercise real application wiring and HTTP boundaries when applicable; non-HTTP features may exercise their actual entry point. Use isolated PostgreSQL for persistence-dependent scenarios and fake external services. Cover tenant isolation, authorization, idempotency, rollback and recovery where applicable.
- Put integration-boundary checks in the appropriate existing suite: unit for isolated behavior, feature for real application/persistence integration. Do not create a third suite by default.
- No mandatory standalone tests for DTOs, contracts, trivial models, validators, transformers or CRUD repositories already covered by Feature tests. Add focused tests for complex or risky behavior not adequately covered.
- Renames, documentation, file moves and behavior-preserving refactors do not require new tests; run relevant existing checks. A newly extracted Action still requires its own Unit coverage. Functional changes update affected tests; reproducible bug fixes require regression coverage.
- Do not duplicate assertions across layers without a distinct purpose, chase coverage percentages or weaken assertions to pass.
- Use synthetic fixtures, isolated databases, deterministic fakes and no unexpected external network calls. Live/E2E checks require explicit authorization.
- Run targeted checks per task and broader regression checks before phase acceptance. Orchestrator verifies meaningful coverage and rejects redundant or empty tests.

## Validation coverage
Test DTO factories for meaningful normalization, invalid input and custom messages in focused Unit or Feature coverage. Action tests use validated DTO values and cover business behavior. Feature tests verify observable rejection and absence of side effects; do not duplicate every schema assertion. No mandatory standalone tests for trivial output DTOs.

## Search coverage
Test shared search behavior once: defaults, allowed filters/sorts, false/zero values, stable tie-breaking, paginated metadata, unpaginated overflow (no truncation), and scope isolation even with OR filters. Test resource-specific handlers and actual Lucid/PostgreSQL behavior in Feature coverage; Action Unit tests use fake concrete search repositories. Verify invalid criteria fail at DTO ingress and unsupported registrations fail closed. No extra suite.

For Action Unit tests use typed structural doubles where compatible or native container swaps/mocks of concrete repositories. Restore swaps after each test; never introduce production repository contracts or unsafe casts solely for testing. Verify the installed mocking APIs.

## Mandatory compatibility checkpoint
Follow the Agent execution gate in [NAMING_CONVENTIONS](NAMING_CONVENTIONS.md). Do not mark compatibility or documentation consistency complete without evidence.

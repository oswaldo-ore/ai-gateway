# Test checklist
- [ ] Actual locked dependencies and scripts inspected.
- [ ] Japa Unit/Feature discovery verified.
- [ ] Isolated PostgreSQL and synthetic fixtures confirmed before mutations.
- [ ] External providers blocked or faked; no live credentials.
- [ ] Action success/failure and relevant feature wiring, scope and persistence covered.
- [ ] Shared DTO/search behavior not duplicated; resource filters and stable pagination tested where applicable.
- [ ] Native DI swaps restored; no unsafe casts or production contracts solely for tests.
- [ ] Commands, exit codes, counts and blockers recorded; E2E only with explicit approval.

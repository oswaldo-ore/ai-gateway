# SERVICE

## Quick Contract
- Responsibility: A cohesive, reusable infrastructure capability, not an application use case or workflow.
- Location: `apps/backend/src/modules/{module}/infrastructure/services`.
- Naming: `{capability}.service.ts` / `{Capability}Service`.
- Dependencies: Explicitly typed infrastructure dependencies; use native DI only when needed and verified.
- Testing: Verify through the consuming adapter/repository/use case; add focused coverage for complex or risky behavior.

## Responsibility
An Infrastructure Service owns a reusable capability that necessarily depends on infrastructure mechanisms, such as coordinating a provider SDK capability for an Adapter. It does not own application policy, authorization, use-case sequencing, persistence, or transaction ownership. If the behavior is a neutral reusable application capability, use an Application [Service](../application/SERVICE.md); if it is external transport, use a [Client](CLIENT.md); if it maps a protocol/SDK to a neutral contract, use an [Adapter](ADAPTER.md).

## Rules
- Keep provider/framework-specific details within Infrastructure and expose explicitly typed methods.
- Do not move a complete use case or business rules from an Action.
- Do not use this as a generic manager, pass-through layer, persistence substitute, or dumping ground.
- Prefer a private method when behavior is intrinsic to its owner.
- Keep independent artifacts in their own files; follow [directory structure](../../DIRECTORY_STRUCTURE.md).

## Testing
Test observable behavior through consuming infrastructure/application flows by default. Add focused tests where complexity or risk is not adequately covered by consumers. Verify transport isolation and compatibility evidence where relevant; static inspection is not runtime proof.

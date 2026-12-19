# APPLICATION VALIDATOR

## Quick Contract
- Responsibility: primary source of input fields, types, normalization, rules and custom messages.
- Location: inline in the owning application input DTO, under Build.dto({ validator, messages }).
- Naming: follow the owning DTO; camelCase fields.

## Rules

Use standalone VineJS. The DTO is the intermediate typed representation; Build handles schema compilation, message configuration and validation once per from() call. Do not create a separate validator file for each DTO or duplicate rules in Actions or HTTP validators. Keep HTTP context, database access, authorization, business invariants and provider SDKs out of the schema. Domain remains library-free. Keep trusted identity separate from untrusted fields.

See [DTO](DTO.md) for the proposed declaration and mandatory compatibility gate, and [ACTION](ACTION.md) for business responsibilities. Test meaningful normalization, rejection and messages without duplicating assertions.

## Naming Convention

The schema and messages are properties of the owning DTO declaration. HTTP-only validators remain independent presentation artifacts.

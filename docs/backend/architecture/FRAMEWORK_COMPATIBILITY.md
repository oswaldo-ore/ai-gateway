# FRAMEWORK COMPATIBILITY

## Purpose
Verify proposed architecture conventions against the exact framework and dependency versions installed in the repository. Documentation approval is not proof of runtime compatibility.

## Required checkpoint
Before adopting a new framework-sensitive artifact or convention:

1. Inspect package manifests and lockfile, Adonis configuration, TypeScript configuration, package imports, starter code and generated files.
2. Verify native APIs and generator capabilities from the installed versions. Do not guess APIs, invent generator flags or replace native tooling.
3. Build the smallest isolated proof of concept using the proposed file names, module locations, imports and dependency-injection pattern.
4. Verify discovery, generated schemas/routes/types, model relations, authentication integration, validation, serialization, dependency injection and test discovery only where relevant to the proposed change.
5. Run the repository's actual typecheck, build and focused Unit/Feature tests.
6. Record exact commands, exit codes, evidence and any framework-required exception in the implementation checkpoint.

For persistence-specific compatibility and evidence gates, follow [DATABASE](DATABASE.md).

## Decision rules
- Prefer native framework behavior over custom wrappers.
- If a proposed convention is unsupported, identify the exact constraint and use the smallest native-compatible exception.
- Preserve existing starter behavior and framework-reserved files.
- If dependencies or runtime are unavailable, report BLOCKED. Do not claim compatibility or proceed with dependent implementation.
- Never silently change architecture or weaken typing to make a proof of concept compile.

## Initial backend compatibility matrix
For the initial AdonisJS backend conventions, verify:

- Native Lucid model generation, custom module paths, relations and schema imports.
- Auth model resolution and configured guards.
- Controller, middleware and Transformer imports/discovery.
- Native VineJS validators and Request integration.
- Route registration and Tuyau generation/inference.
- Concrete repository injection through native Adonis IoC.
- Native Ace generator help and supported configuration.
- Japa Unit and Feature test discovery.

Not every feature needs every check. Select only the checks affected by the artifact being introduced and record why omitted checks are irrelevant.

## Audit before closing documentation work
Check tracked Markdown standards and examples for contradictions with the approved architecture, including obsolete paths, duplicate entities, repository contracts, incorrect imports, Request/Resource naming and test paths. Fix contradictions at their source. Report only findings, corrections and remaining blockers.

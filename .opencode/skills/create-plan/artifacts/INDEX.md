# Planning artifact catalog
Read this index first. Select only artifacts justified by the approved scope. PLAN is the sole unconditional artifact. All other entries are optional; executable plans still require durable progress history, inline or separate. An entry describes a tool, not a required output. To extend, add a contract and an index row; no SKILL.md change is needed. Contracts cannot override architecture, approval or execution rules.

| Artifact | Output | Selection trigger |
|---|---|---|
| [PLAN](PLAN.md) | README.md | Every plan; canonical entry point. |
| [PHASE](PHASE.md) | <stable-id>_<TITLE>.md | A phase needs independent navigation or bounded execution context. |
| [SUBPLAN](SUBPLAN.md) | README.md in a linked subdirectory | A large phase needs its own index and independently managed tasks. |
| [DECISIONS](DECISIONS.md) | DECISIONS.md | Multiple material design decisions need durable shared references. |
| [DATA_MODEL](DATA_MODEL.md) | DATA_MODEL.md | Persistent schema or storage ownership changes need a shared contract. |
| [HISTORY](HISTORY.md) | HISTORY.md | Executable plans with enough progress evidence to justify a separate log. |
| [REQUIREMENTS](REQUIREMENTS.md) | REQUIREMENTS.md | Many cross-phase requirements need independent stable IDs. |
| [FUNCTIONAL_FLOW](FUNCTIONAL_FLOW.md) | FUNCTIONAL_FLOW.md | Complex interactions, state transitions or cross-system flows need a shared explanation. |
| [TRACEABILITY](TRACEABILITY.md) | TRACEABILITY.md | Many-to-many requirement/task/verification mapping is genuinely needed. |
| [PLAN_REVIEW](PLAN_REVIEW.md) | PLAN_REVIEW.md | Independent complex review findings must be retained for follow-up. |

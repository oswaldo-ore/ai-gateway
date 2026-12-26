# Traceability
Previous IDs refer to the conversation proposal, not an existing committed plan. All ranges inclusive.
| Previous ID | Function | New phase/task | Classification / rationale |
|---|---|---|---|
| F00-01–06 | Technical setup | F00-01–06 | Conserved |
| F01-01–04 | Shared foundations | F01-02 | Introduced with consumer |
| F01-01–05 | Administrator, projects, configuration and project tokens | F01-01–05 | Retained |
| F02-01–06 | Evolution-backed WhatsApp REST integration | F02-01–06 | Consolidated in F02 |

Webhook event routing traceability: `CONNECTION_UPDATE` → F02-05 account state/phone; `MESSAGES_UPSERT` → F02-05 inbound message persistence and D02 scheduling; `MESSAGES_UPDATE` → F02-05 outbound delivery status; optional `SEND_MESSAGE` → F02-05 only after F02-01 confirms provider semantics. Instance webhook setup → F02-02/F02-03; callback receipt and dispatch → F02-05.
| F03-01–04 | MCP integration | F03-01 (Project endpoint field); F03-02 (accepted authenticated transport/discovery) | Simplified; no MCP module or connection table |
| F04-01–05 | AI agents and native memory | F04-01–05 | Retained |
| F05-01–04 | Message orchestration and tool execution | F05-01–04 | Retained |
| F06-01–02 | Functional regression and manual acceptance | F06-01–02 | Retained |
| [F06-03](stage-01-functional/F06_FUNCTIONAL_ACCEPTANCE.md#f06-03--global-ai-provider-and-model-selection) | R04 global provider/model selection | F06-03 | Planned; execution pending authorization |
| F07-01–05 | Delegated auth | F07-01–04 | Conserved |
| F08-01–05 | Mastra/Gemini/memory | F04-01–03 (persistent conversational memory); F08-01–02 (optional semantic memory/RAG evaluation) | Deferred until measured need |
| F09-01–06 | MCP | F03-02; F07-04 | Reorganized |
| F10-01–06 | Confirmation/execution | F04-03; F05-02–04; F13-02–03 | Split minimum/hardening |
| F11-01–05 | Orchestration | F05-01–04 | Conserved |
| F12-01–04 | Audio | F10-01–03 | Conserved |
| F13-01–05 | Recovery | F09-03; F13-01–03; F14-01–03 | Split |
| F14-01–07 | Frontend | F11-01–06 | Conserved |
| F15-01–04 | Acceptance | F06-01–02; F12-01–03; F15-01–03 | Split early/final |

Requirements mapping: R01 F01/F06/F15; R02 F01-05/F02-01–06/F15 (PROJECT_TOKEN tenant context, environment-configured Evolution bridge, Gateway-generated instance names, project-owned accounts); R03 F03; R04 F04/F08; R05 F03/F07-01–04; R06 F05/F13; R07 F02/F10 (F02 connection/message webhooks, connected phone number and project REST text; F10 audio); R08 F01/F11 (F01 Projects UI; no WhatsApp dashboard or conversation UI); R09 F00/F09; R10 F02/F05 (minimal provider boundary; no future adapter implementation); R11 all phases; R12 F02/F05/F12–F15. R06/R15 refined to selective approval under D05/D06; F02-07 removed from scope. Native capability decisions remain D02/D06/D08/D09.

R13 F01/F03/F04/F06; R14 F00/F04/F05/F06 (persistent conversational memory); semantic memory/RAG deferred to F08 or later; R15 F04/F05/F06; R16 F07-02–04 (secure channel binding, durable callback and fresh write approval). Existing IDs retained; F08 basic memory responsibilities moved to F04 without adding duplicate tasks.

R17: F00-01/02/03/05/06 foundations; F01-03/05 persistence and CLI; F02-01–06 Evolution account provisioning, QR/connection lifecycle, webhooks, phone identity and text messaging; F03-01 Project MCP endpoint field and F03-02 transport/discovery (accepted); F04-01/03 native persistent conversational memory; semantic memory deferred; F05-01/04 orchestration; F06-01/02 functional acceptance; F07-03/F08-02/F09-02/F10-02/F11-02/F12-02/F13-02/F14-03/F15-02 incremental extensions. Existing IDs/dependencies retained.

Audit closure dependencies: D02 F00-05 → F02-05/F05/F09; D05 F03-02 → F05-03; D06 F04-03 → F05; D13 base F00-02 → F01, transport F03-02 (accepted) → F05-03, functional F06 → F07. Existing serial task chain retained.

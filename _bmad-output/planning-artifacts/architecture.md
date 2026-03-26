---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
  - 5
  - 6
  - 7
  - 8
inputDocuments:
  - /home/under/projects/ai/mcp-assana/_bmad-output/planning-artifacts/prd.md
  - /home/under/projects/ai/mcp-assana/_bmad-output/planning-artifacts/implementation-readiness-report-2026-03-26.md
workflowType: 'architecture'
project_name: 'mcp-assana'
user_name: 'Under'
date: '2026-03-26'
lastStep: 8
status: 'complete'
completedAt: '2026-03-26'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
The product defines 50 functional requirements centered on a narrow local MCP integration with Asana. Architecturally, these requirements imply a service that must expose a fixed set of tool contracts, mediate all access to Asana through a controlled client layer, and support both read and write workflows without exposing arbitrary API passthrough. The functional surface is intentionally small, but each tool must behave predictably and safely under real operational conditions.

The requirements naturally group into a few architectural responsibility areas: MCP transport and tool registration, configuration and secret loading, Asana API access, input validation, DTO mapping, operational error handling, and documentation/supporting examples. The architecture will need to keep these concerns separate enough that AI-assisted implementation remains consistent and does not mix transport logic, business rules, and external API behavior.

**Non-Functional Requirements:**
The most important non-functional drivers are security, reliability, integration stability, and operability. The architecture must enforce local-only execution, environment-based secret loading, no token leakage, stable tool schemas, bounded retry, and readable normalized failures. It must also preserve a constrained contract so future extension does not turn the product into a generic proxy.

Performance is relevant only to the extent that tool invocation remains usable inside an interactive Codex workflow. Scalability is not a first-order V1 driver because the target model is a single-user local integration, but maintainability is important because the product is intended to become a repeatable connector pattern.

**Scale & Complexity:**
This is a medium-complexity project. The business domain is simple, but architectural care is required because the product sits at the boundary between an LLM host, a local MCP runtime, and an external SaaS API with rate limits and eventual consistency behavior.

- Primary domain: local MCP integration service for Asana
- Complexity level: medium
- Estimated architectural components: 6-8

### Technical Constraints & Dependencies

The architecture is constrained by the requirement to run only as a local MCP server over `stdio`. It depends on Codex MCP configuration as the execution host and on Asana API as the external system of record. Authentication must be provided through environment variables, and the architecture cannot assume a public deployment model, browser client, or multi-user web surface.

The design must also account for Asana-specific behaviors including `429` handling with `Retry-After`, non-immediate search consistency after write operations, and a need to confirm writes through direct responses or follow-up `get_task` reads.

### Cross-Cutting Concerns Identified

Cross-cutting concerns that will affect multiple components include:
- secret handling and configuration validation
- strict input validation for all tools
- normalized error mapping across transport and API failures
- retry and backoff policy
- response shaping and DTO mapping
- logging safety and redaction
- stable tool contract versioning discipline
- guardrails against broadening the API surface beyond V1 intent

## Starter Template Evaluation

### Primary Technology Domain

Local MCP integration service / backend tool server based on project requirements analysis.

### Starter Options Considered

**Option 1: Clone the official MCP TypeScript example server**
The official MCP ecosystem provides `weather-server-typescript` in the `modelcontextprotocol/quickstart-resources` repository as a maintained reference implementation. This is useful as a reference or bootstrap source, but it is not a production starter for this project shape. It carries example-specific logic that would need to be removed and reorganized.

**Option 2: Build from the official TypeScript SDK quickstart pattern**
The official MCP TypeScript SDK documentation supports building a local `stdio` server directly with `@modelcontextprotocol/sdk`. This matches the project more closely than cloning a demo server and provides a cleaner baseline for a narrow production-oriented Asana connector.

**Option 3: Use a general backend framework starter**
Framework starters such as NestJS or Fastify could be used, but they are misaligned with the project’s shape. This product does not need an HTTP-first service foundation, controller layer, or framework-heavy runtime model. Using a general backend starter would add structure that does not map to the actual product constraints.

### Selected Starter: Custom Minimal TypeScript MCP Server

**Rationale for Selection:**
A custom minimal TypeScript MCP server is the best fit because:
- the product is a local `stdio` MCP server, not a web app,
- the official MCP SDK directly supports the required transport,
- the architecture requires a narrow contract and explicit control over tool registration, validation, DTO mapping, retry, and error normalization,
- a custom skeleton avoids carrying demo-server noise or overbuilt framework structure into the codebase.

This approach uses official MCP building blocks while keeping the codebase shaped around the real product boundaries.

**Initialization Command:**

```bash
mkdir asana-codex-mcp && cd asana-codex-mcp && npm init -y && npm install @modelcontextprotocol/sdk@latest zod@latest && npm install -D typescript@latest tsx@latest @types/node@latest
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
TypeScript on Node.js using the official MCP TypeScript SDK.

**Styling Solution:**
Not applicable. This project has no frontend styling surface.

**Build Tooling:**
Initial build should use `tsc` with a simple `src -> dist` output path. This keeps the runtime transparent and aligned with the PRD requirement to run a compiled `dist/server.js`.

**Testing Framework:**
No testing framework is imposed by the starter itself. This remains an explicit architecture decision to be made later, likely around Node-native tests or a lightweight TypeScript-compatible runner.

**Code Organization:**
The starter should begin with a minimal layered structure:
- `src/server.ts`
- `src/config.ts`
- `src/clients/asanaClient.ts`
- `src/tools/*`
- `src/utils/*`

This structure aligns with the PRD and keeps transport, API integration, tool logic, and shared utilities separated.

**Development Experience:**
Use `tsx` for local TypeScript execution in development, while producing compiled JavaScript for actual Codex MCP runtime usage.

**Note:** Project initialization using this command should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- No persistent database in V1
- No caching layer in V1
- Environment-based PAT authentication only
- MCP `stdio` as the sole runtime transport
- Zod schemas as the validation boundary for all tool inputs
- Dedicated Asana client abstraction with normalized error handling and bounded retry
- Structured redacted logging
- Compiled TypeScript-to-Node runtime for execution from `dist/server.js`

**Important Decisions (Shape Architecture):**
- Thin tool handlers delegating to service/client layers
- DTO mappers separating Asana response shape from MCP response shape
- Error taxonomy shared across all tools
- Retry policy limited to transient failures and `429`
- Search never used as the sole source of post-write verification

**Deferred Decisions (Post-MVP):**
- Allowlist persistence beyond env configuration
- Feature flags for write tools
- Persistent audit/event storage
- Advanced observability stack
- Broader policy engine for operation restrictions

### Data Architecture

The product will not use an application database in V1. All task state remains in Asana as the external system of record. The local MCP server is stateless between invocations except for in-memory runtime state needed during one process lifecycle.

**Decision:** No database in MVP  
**Rationale:** The PRD defines a narrow connector, not a stateful platform. Adding persistence would increase complexity without solving a validated MVP need.  
**Implications:** No migrations, no ORM, no local task shadow model, no sync engine.

**Decision:** No caching layer in MVP  
**Rationale:** Caching introduces freshness and invalidation risk, especially given Asana search consistency constraints after writes.  
**Implications:** Requests read directly from Asana; performance optimization stays secondary to correctness.

**Decision:** Schema validation at boundaries with Zod  
**Rationale:** Validation belongs at tool boundaries where untrusted model input enters the system.  
**Affects:** All tool handlers and shared schema definitions.

### Authentication & Security

**Decision:** Authentication uses `ASANA_ACCESS_TOKEN` from environment variables only  
**Rationale:** This directly matches the PRD and minimizes moving parts for a single-user local integration.  
**Affects:** Config loader, startup validation, operator documentation.

**Decision:** Authorization is enforced by scope-limiting configuration, not a multi-user RBAC system  
**Rationale:** The product is not multi-tenant and does not need internal user roles in V1.  
**Affects:** Optional workspace/project restrictions via env config.

**Decision:** Redacted structured logging  
**Rationale:** Logs must support troubleshooting without leaking secrets or sensitive task/comment payloads.  
**Affects:** Shared logger utility, error handling, operational diagnostics.

### API & Communication Patterns

**Decision:** MCP over `stdio` is the only supported host communication pattern  
**Rationale:** This is the core product constraint from the PRD.  
**Affects:** Server bootstrap, runtime model, deployment assumptions.

**Decision:** Asana communication remains direct HTTP API access behind a dedicated client abstraction  
**Rationale:** Tool handlers should not own request construction, auth headers, retry, or error normalization.  
**Affects:** `asanaClient`, shared error model, testability.

**Decision:** Stable tool-oriented contracts, not generic API passthrough  
**Rationale:** The product value comes from constrained, model-safe operations rather than API completeness.  
**Affects:** Tool schemas, mapper layer, future extensibility discipline.

**Decision:** Post-write verification by direct write response or `get_task(gid)`  
**Rationale:** This avoids architectural dependence on eventually consistent search behavior.  
**Affects:** Create/update/comment flow design and acceptance testing.

### Frontend Architecture

Not applicable in the traditional sense. The product has no browser UI or mobile client in V1.

However, there is an operator experience surface:
- installation flow,
- Codex configuration,
- environment setup,
- troubleshooting feedback,
- examples and docs.

These concerns are handled through documentation and CLI/runtime ergonomics rather than a rendered frontend.

### Infrastructure & Deployment

**Decision:** Local Node.js process execution from compiled `dist/server.js`  
**Rationale:** This aligns with Codex MCP configuration expectations and keeps runtime behavior explicit.

**Decision:** No cloud deployment architecture in MVP  
**Rationale:** Public hosting is explicitly out of scope.  
**Affects:** No container orchestration or remote service topology required for MVP.

**Decision:** Minimal CI focused on lint, typecheck, and tests  
**Rationale:** The product is a local integration service; architectural priority is correctness and contract stability, not deployment automation breadth.  
**Affects:** Repo automation and definition of done.

### Decision Impact Analysis

**Implementation Sequence:**
1. Initialize minimal TypeScript MCP server skeleton
2. Implement configuration and startup validation
3. Implement shared logging and error taxonomy
4. Implement Asana client with retry/error normalization
5. Implement shared schemas and DTO mappers
6. Implement read tools
7. Implement write tools
8. Add tests and documentation

**Cross-Component Dependencies:**
- Tool handlers depend on schemas, client, mappers, and error taxonomy
- Retry and error normalization must be centralized to keep all tools consistent
- Logging policy touches config, client, and tool execution paths
- The absence of a database simplifies architecture but makes Asana availability and API semantics first-class concerns

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
8 areas where AI agents could make incompatible choices:
- tool schema definition
- tool registration structure
- Asana client usage
- DTO mapping boundaries
- error taxonomy and translation
- config/env handling
- logging and redaction
- test placement and naming

### Naming Patterns

**API / Tool Naming Conventions:**
- MCP tool names use `snake_case` with `asana_` prefix, matching the PRD contract exactly.
- Internal TypeScript functions use `camelCase`.
- Type/interface/schema names use `PascalCase`.
- File names use `camelCase.ts` for modules and avoid mixed naming styles.

**Code Naming Conventions:**
- Tool handler files: `listWorkspaces.ts`, `listProjects.ts`, `searchTasks.ts`, `getTask.ts`, `createTask.ts`, `updateTask.ts`, `addComment.ts`
- Shared schema exports: `ListProjectsInputSchema`, `SearchTasksInputSchema`
- DTO mapper functions: `mapWorkspace`, `mapProject`, `mapTaskSummary`, `mapTaskDetail`, `mapWriteResult`
- Error classes/types: `AsanaApiError`, `ValidationError`, `ConfigurationError`, `RateLimitError`

### Structure Patterns

**Project Organization:**
- `src/server.ts` owns MCP server bootstrap and tool registration only.
- `src/config.ts` owns env parsing and configuration validation only.
- `src/clients/asanaClient.ts` owns outbound Asana communication only.
- `src/tools/*` owns tool-level input parsing, delegation, and result shaping only.
- `src/utils/*` owns cross-cutting shared utilities such as logging, retry, errors, and mappers.
- Tests should be co-located as `*.test.ts` next to the module they validate unless integration tests require a dedicated `tests/` folder.

**File Structure Patterns:**
- One MCP tool per file.
- Shared logic must not be duplicated across tool handlers.
- No direct Asana HTTP calls from `src/tools/*`; all outbound calls go through the client layer.
- No schema definitions embedded inline in `server.ts`.

### Format Patterns

**API Response Formats:**
- MCP tool outputs return simplified DTOs only, never raw Asana payloads.
- Read operations return only the fields defined by the PRD.
- Write operations return confirmation-focused outputs: stable identifiers, key state fields, and permalink when available.
- No generic `{ data, error }` wrapper unless required by MCP SDK conventions at the transport layer; business-level payloads remain direct and minimal.

**Error Response Structure:**
- Errors surfaced to the model must be normalized, human-readable, and action-oriented.
- Preferred application error shape:
  - `code`
  - `message`
  - optional `details`
- Internal stack traces and secret-bearing payloads must never be returned to the caller.

**Data Exchange Formats:**
- External JSON from Asana may remain in Asana-native form inside the client.
- Internal TypeScript object fields should use `camelCase`.
- Public DTO output fields should stay aligned with the PRD contract, even if that means preserving selected Asana field names like `due_on` or `permalink_url` when intentionally part of the contract.
- Dates must use `YYYY-MM-DD` where the PRD expects date-only values.

### Communication Patterns

**Client Boundary Pattern:**
- Tool handlers call client methods such as `listWorkspaces`, `listProjects`, `searchTasks`, `getTask`, `createTask`, `updateTask`, `addComment`.
- The client returns typed internal objects or normalized raw results.
- Mappers convert client results into MCP-facing DTOs.

**Logging Pattern:**
- Use structured logging only.
- Log event names and high-signal metadata, not full secret values or full note/comment bodies by default.
- Log levels:
  - `debug` for local development diagnostics
  - `info` for lifecycle events
  - `warn` for recoverable external failures
  - `error` for terminal operation failures

### Process Patterns

**Validation Pattern:**
- Every tool validates input before any client call.
- Validation failures terminate at the boundary and never fall through to the Asana client.
- Shared scalar validation rules such as `gid`, `limit`, and `YYYY-MM-DD` date formats should live in reusable schema helpers.

**Retry Pattern:**
- Retry is centralized in a shared utility or client wrapper.
- Only transient failures and explicit rate-limit cases are retried.
- Retries are bounded and must respect `Retry-After` for `429`.
- Tool handlers must not implement their own bespoke retry loops.

**Error Handling Pattern:**
- External API errors are translated once into normalized internal error types.
- Tool handlers convert normalized errors into model-facing messages consistently.
- Search must never be used as the sole verification path after create/update.

### Enforcement Guidelines

**All AI Agents MUST:**
- preserve the exact 7-tool V1 contract unless the architecture document is explicitly updated,
- route all Asana communication through the client layer,
- define and use schemas at tool boundaries,
- return mapped DTOs instead of raw external payloads,
- use the shared error and retry utilities instead of inventing local variants,
- avoid introducing persistence, caching, or HTTP-serving behavior into V1.

**Pattern Enforcement:**
- PR reviews and story acceptance should check new modules against these boundaries.
- Any deviation should be corrected in architecture first, then implementation.
- New tools or shared modules must follow existing naming, schema, mapper, and error patterns before merge.

### Pattern Examples

**Good Examples:**
- `searchTasks.ts` validates input with `SearchTasksInputSchema`, calls `asanaClient.searchTasks`, then maps results with `mapTaskSummary`.
- `asanaClient.updateTask` handles auth headers, retry policy, and Asana error normalization internally.
- `logger.warn({ event: "asana.rate_limited", retryAfter }, "Asana rate limited request")`

**Anti-Patterns:**
- A tool handler making direct `fetch` calls to Asana.
- Returning full Asana JSON because “it might be useful later.”
- A second retry implementation inside one tool file.
- Logging full `ASANA_ACCESS_TOKEN`, task notes, or comment text in default logs.
- Adding a generic `asanaRequest(method, path, body)` escape hatch.

## Project Structure & Boundaries

### Complete Project Directory Structure

```text
asana-codex-mcp/
├── README.md
├── package.json
├── tsconfig.json
├── .gitignore
├── .env.example
├── .codex/
│   └── config.toml.example
├── src/
│   ├── server.ts
│   ├── config.ts
│   ├── types.ts
│   ├── clients/
│   │   └── asanaClient.ts
│   ├── tools/
│   │   ├── listWorkspaces.ts
│   │   ├── listProjects.ts
│   │   ├── searchTasks.ts
│   │   ├── getTask.ts
│   │   ├── createTask.ts
│   │   ├── updateTask.ts
│   │   └── addComment.ts
│   ├── schemas/
│   │   ├── common.ts
│   │   ├── listProjects.ts
│   │   ├── searchTasks.ts
│   │   ├── getTask.ts
│   │   ├── createTask.ts
│   │   ├── updateTask.ts
│   │   └── addComment.ts
│   └── utils/
│       ├── errors.ts
│       ├── logger.ts
│       ├── retry.ts
│       └── mappers.ts
├── tests/
│   ├── integration/
│   │   ├── listWorkspaces.test.ts
│   │   ├── listProjects.test.ts
│   │   ├── searchTasks.test.ts
│   │   ├── getTask.test.ts
│   │   ├── createTask.test.ts
│   │   ├── updateTask.test.ts
│   │   └── addComment.test.ts
│   ├── fixtures/
│   │   └── asanaResponses.ts
│   └── helpers/
│       └── testServer.ts
└── dist/
```

### Architectural Boundaries

**API Boundaries:**
- The only host-facing boundary is the MCP server exposed through `src/server.ts`.
- The only external system boundary is `src/clients/asanaClient.ts`.
- No file outside `clients/` may perform direct HTTP communication with Asana.
- No file outside `server.ts` may own MCP transport bootstrap and tool registration.

**Component Boundaries:**
- `tools/` owns one tool handler per MCP operation.
- `schemas/` owns tool input validation and reusable scalar constraints.
- `utils/mappers.ts` owns transformation from Asana payloads to MCP-facing DTOs.
- `utils/errors.ts` owns normalized internal error taxonomy.
- `utils/retry.ts` owns bounded retry behavior.
- `utils/logger.ts` owns structured redacted logging.

**Service Boundaries:**
- V1 does not introduce a separate service layer beyond the Asana client and tool handlers.
- If shared business logic emerges later, it may be introduced as a distinct layer rather than duplicated across tools.
- Tool handlers remain orchestration points, not business-logic dumping grounds.

**Data Boundaries:**
- Asana is the only system of record.
- No local persistence or cache layer exists in MVP.
- DTO mapping is the boundary between external payload shape and internal/host-facing response shape.

### Requirements to Structure Mapping

**Feature / FR Mapping:**
- Local MCP operation → `src/server.ts`, `src/config.ts`
- Configuration and access control → `src/config.ts`, `src/schemas/common.ts`
- Workspace and project discovery → `src/tools/listWorkspaces.ts`, `src/tools/listProjects.ts`, `src/clients/asanaClient.ts`, `src/utils/mappers.ts`
- Task discovery and inspection → `src/tools/searchTasks.ts`, `src/tools/getTask.ts`, `src/schemas/searchTasks.ts`, `src/schemas/getTask.ts`
- Task creation and update → `src/tools/createTask.ts`, `src/tools/updateTask.ts`, `src/schemas/createTask.ts`, `src/schemas/updateTask.ts`
- Commenting and collaboration → `src/tools/addComment.ts`, `src/schemas/addComment.ts`
- Validation, error handling, and safety → `src/schemas/*`, `src/utils/errors.ts`, `src/utils/retry.ts`, `src/utils/logger.ts`
- Documentation and developer enablement → `README.md`, `.env.example`, `.codex/config.toml.example`

**Cross-Cutting Concerns:**
- Secret handling → `src/config.ts`
- Error normalization → `src/utils/errors.ts`
- Retry policy → `src/utils/retry.ts`
- Logging redaction → `src/utils/logger.ts`
- DTO consistency → `src/utils/mappers.ts`
- Shared scalar validation → `src/schemas/common.ts`

### Integration Points

**Internal Communication:**
- `server.ts` registers tools and delegates to handlers.
- Tool handlers validate input via `schemas/`, call `asanaClient`, then map results via `mappers.ts`.
- Errors raised by the client or validation layer are normalized and surfaced consistently.

**External Integrations:**
- Asana API via `src/clients/asanaClient.ts`
- Codex MCP host via `src/server.ts`
- Local env configuration via `src/config.ts`

**Data Flow:**
1. Codex invokes MCP tool
2. `server.ts` dispatches to tool handler
3. Tool handler validates input
4. Tool handler calls `asanaClient`
5. Client handles auth, request, retry, and error normalization
6. Tool handler maps response to DTO
7. MCP returns simplified result to host

### File Organization Patterns

**Configuration Files:**
- Root-level project configuration only
- Runtime secrets never committed
- `.env.example` documents required and optional environment variables
- `.codex/config.toml.example` documents local Codex integration shape

**Source Organization:**
- Source code grouped by responsibility, not by generic framework foldering
- One tool per file
- Shared primitives extracted only when reused across multiple tools
- No mixed transport/client/mapper logic in a single module

**Test Organization:**
- Integration tests grouped by tool workflow under `tests/integration/`
- Shared mocked payloads in `tests/fixtures/`
- Shared setup helpers in `tests/helpers/`
- Unit tests may be co-located later if the codebase grows, but integration-oriented coverage is the MVP priority

**Asset Organization:**
- No frontend static asset layer in MVP
- Generated build output only in `dist/`

## Architecture Validation Results

### Coherence Validation

**Decision Compatibility:**
All major decisions are compatible. The local-only MCP transport, stateless runtime, env-based authentication, dedicated Asana client, and narrow DTO-focused tool contracts reinforce each other instead of conflicting. No decision requires a persistence layer, HTTP server, or multi-user auth model that would contradict the PRD.

**Pattern Consistency:**
The implementation patterns support the chosen architecture. Naming rules, validation boundaries, retry centralization, mapper ownership, and logging/redaction rules all align with the selected stack and help prevent divergent agent implementations.

**Structure Alignment:**
The project structure supports the architecture directly. `server.ts`, `config.ts`, `clients/`, `tools/`, `schemas/`, and `utils/` map cleanly to the chosen boundaries and leave little room for ambiguity about responsibility ownership.

### Requirements Coverage Validation

**Feature Coverage:**
All major FR categories are architecturally supported:
- MCP runtime and local execution
- configuration and access control
- workspace/project discovery
- task search and inspection
- task create/update
- comment flows
- validation and error handling
- documentation and developer enablement

**Functional Requirements Coverage:**
The architecture supports all 50 FRs through explicit module boundaries and shared cross-cutting utilities. No FR category appears orphaned or unsupported by the proposed structure.

**Non-Functional Requirements Coverage:**
The architecture addresses all critical NFR areas:
- security through env secrets, redacted logs, and no public HTTP surface
- reliability through bounded retry and normalized errors
- integration stability through explicit MCP/Asana boundaries
- maintainability through strict module responsibilities
- performance through minimal payload shaping and stateless execution

### Implementation Readiness Validation

**Decision Completeness:**
Critical implementation-blocking decisions are documented. The architecture clearly states what exists in MVP and what is intentionally deferred.

**Structure Completeness:**
The proposed directory structure is specific enough for implementation. It defines concrete files and directories rather than generic placeholders.

**Pattern Completeness:**
The patterns are sufficient to guide multiple AI agents consistently. Major conflict points are covered: naming, validation, tool boundaries, client boundaries, logging, retry, and DTO mapping.

### Gap Analysis Results

**Critical Gaps:**
- None inside the architecture itself.

**Important Gaps:**
- Exact package pinning should be finalized at implementation time from current registry data.
- Testing framework choice remains lightly specified and should be finalized in implementation planning.
- A separate UX/service-experience artifact could still help with setup/troubleshooting flows, but it is not a hard architectural blocker.

**Nice-to-Have Gaps:**
- A future ADR-style breakdown for especially sensitive decisions such as retry policy or logging redaction.
- A future sequence diagram for create/update verification flow.

### Validation Issues Addressed

- Removed implicit temptation to add a database by explicitly declaring Asana as the only system of record in MVP.
- Prevented tool-layer sprawl by enforcing the client boundary and mapper ownership.
- Reduced future API-surface creep by documenting the prohibition on generic passthrough requests.
- Resolved structure ambiguity by defining a complete concrete project tree.

### Architecture Completeness Checklist

**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**
- [x] Critical decisions documented
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Security and reliability considerations addressed

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION PLANNING

**Confidence Level:** High

**Key Strengths:**
- Clear separation of responsibilities
- Strong alignment with PRD constraints
- Low ambiguity for implementation agents
- Explicit control of operational risk areas
- Narrow and enforceable MVP surface

**Areas for Future Enhancement:**
- richer policy controls for write operations
- stronger observability and optional auditability
- broader test strategy standardization
- post-MVP expansion pattern for additional Asana tools

### Implementation Handoff

**AI Agent Guidelines:**
- Follow architectural boundaries exactly as documented
- Keep all Asana communication inside the client layer
- Validate every tool input through schemas
- Return only mapped DTOs to MCP callers
- Reuse shared retry, error, and logging utilities
- Do not introduce persistence or HTTP-serving behavior into MVP unless architecture is explicitly revised

**First Implementation Priority:**
Initialize the minimal TypeScript MCP server skeleton and establish the shared foundation layers in this order:
1. `config.ts`
2. `logger.ts`
3. `errors.ts`
4. `retry.ts`
5. `asanaClient.ts`
6. first read-only tool flow

### Development Workflow Integration

**Development Server Structure:**
- `tsx` runs `src/server.ts` during development
- Compiled runtime uses `dist/server.js`
- The source tree mirrors the runtime boundary structure exactly

**Build Process Structure:**
- TypeScript compilation emits from `src/` to `dist/`
- No bundling assumptions required for MVP
- Build output should preserve enough module clarity for debugging and operational inspection

**Deployment Structure:**
- Structure supports local-only execution
- No cloud deployment folders, infrastructure manifests, or container orchestration files are required in MVP
- If containerization is added later, it should wrap the existing runtime rather than reshape the source layout

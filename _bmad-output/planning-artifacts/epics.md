---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
inputDocuments:
  - /home/under/projects/ai/mcp-assana/_bmad-output/planning-artifacts/prd.md
  - /home/under/projects/ai/mcp-assana/_bmad-output/planning-artifacts/architecture.md
---

# mcp-assana - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for mcp-assana, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Użytkownik techniczny może uruchomić produkt jako lokalny serwer MCP zintegrowany z Codexem.
FR2: Użytkownik techniczny może skonfigurować produkt przez lokalny wpis w konfiguracji Codexa z użyciem ścieżki absolutnej do serwera.
FR3: Produkt może działać wyłącznie przez transport `stdio`.
FR4: Produkt nie wystawia publicznego endpointu HTTP jako warunku działania.
FR5: Produkt może zostać uruchomiony i używany w środowisku jednoużytkownikowym bez dodatkowej infrastruktury sieciowej.
FR6: Użytkownik techniczny może przekazać token dostępu do Asany przez zmienną środowiskową.
FR7: Produkt może odczytywać opcjonalny domyślny identyfikator workspace z konfiguracji środowiskowej.
FR8: Produkt może odczytywać opcjonalne ograniczenia zakresu projektów z konfiguracji środowiskowej.
FR9: Produkt odmawia wykonania operacji wymagających autoryzacji, gdy token jest nieobecny lub nieważny.
FR10: Produkt nie udostępnia użytkownikowi ani modelowi generycznego mechanizmu wykonywania dowolnych requestów do Asany.
FR11: Użytkownik może pobrać listę dostępnych workspace'ów Asany.
FR12: Użytkownik może pobrać listę projektów dla wskazanego workspace'u.
FR13: Użytkownik może ograniczyć listowanie projektów do określonego stanu archiwizacji, jeśli filtr jest dostępny.
FR14: Produkt zwraca dla workspace'ów i projektów wyłącznie pola potrzebne do dalszych decyzji operacyjnych.
FR15: Produkt informuje użytkownika, gdy wskazany workspace nie istnieje lub nie jest dostępny.
FR16: Użytkownik może wyszukiwać taski w Asanie z użyciem wspieranego zestawu filtrów.
FR17: Użytkownik może wyszukiwać taski w określonym workspace.
FR18: Użytkownik może opcjonalnie zawężać wyszukiwanie do projektu.
FR19: Użytkownik może wyszukiwać taski po tekście, statusie ukończenia, assignee i przedziałach dat.
FR20: Produkt może ograniczać rozmiar wyniku wyszukiwania do kontrolowanego limitu.
FR21: Użytkownik może pobrać szczegóły konkretnego taska po `gid`.
FR22: Produkt zwraca dla taska wyłącznie kluczowe pola potrzebne do pracy operacyjnej.
FR23: Produkt informuje użytkownika, gdy task nie istnieje lub nie jest dostępny.
FR24: Produkt umożliwia użycie pobrania taska jako źródła prawdy dla finalnego stanu taska.
FR25: Użytkownik może utworzyć nowy task w określonym workspace.
FR26: Użytkownik może opcjonalnie przypisać nowy task do projektu podczas tworzenia.
FR27: Użytkownik może opcjonalnie ustawić nazwę, notatki, assignee i termin podczas tworzenia taska.
FR28: Produkt zwraca wynik utworzenia taska z identyfikatorem i podstawowym stanem obiektu.
FR29: Użytkownik może zaktualizować istniejący task po `gid`.
FR30: Użytkownik może aktualizować nazwę, notatki, status ukończenia, assignee i termin taska.
FR31: Produkt zwraca wynik aktualizacji taska z podstawowym stanem po zapisie.
FR32: Produkt może potwierdzać rezultat operacji zapisu bez użycia natychmiastowego wyszukiwania jako jedynego mechanizmu weryfikacji.
FR33: Użytkownik może dodać komentarz do istniejącego taska po `gid`.
FR34: Produkt potwierdza rezultat dodania komentarza w sposób czytelny dla użytkownika.
FR35: Produkt może zwrócić link do taska po operacji komentarza, jeśli jest dostępny.
FR36: Produkt wspiera workflow, w którym komentarz jest dodawany po wcześniejszym wyszukaniu i potwierdzeniu właściwego taska.
FR37: Produkt waliduje wymagane pola wejściowe dla każdego narzędzia przed wykonaniem operacji.
FR38: Produkt waliduje format dat wejściowych tam, gdzie daty są wspierane.
FR39: Produkt odrzuca wejścia niespełniające kontraktu narzędzia czytelnym komunikatem błędu.
FR40: Produkt zwraca błędy operacyjne Asany jako uporządkowane komunikaty zrozumiałe dla użytkownika.
FR41: Produkt informuje użytkownika o przypadkach unauthorized, forbidden, not found i rate limited.
FR42: Produkt może ponawiać wybrane operacje w przypadku chwilowych błędów i rate limitingu.
FR43: Produkt respektuje ograniczenia Asany dotyczące opóźnionej spójności wyszukiwania po operacjach zapisu.
FR44: Produkt ogranicza odpowiedzi narzędzi do danych niezbędnych dla modelu i użytkownika.
FR45: Produkt nie ujawnia tokena dostępowego w standardowych odpowiedziach operacyjnych.
FR46: Użytkownik techniczny ma dostęp do dokumentacji instalacji i uruchomienia lokalnego serwera.
FR47: Użytkownik techniczny ma dostęp do przykładu konfiguracji `config.toml` dla Codexa.
FR48: Użytkownik techniczny ma dostęp do dokumentacji opisującej dostępne narzędzia, ich wejścia i wyjścia.
FR49: Użytkownik techniczny ma dostęp do przykładów pokazujących zalecany workflow użycia narzędzi przez Codex.
FR50: Produkt wspiera ścieżkę adopcji z ręcznego workflow Asany lub ad hoc skryptów do kontrolowanych narzędzi MCP.

### NonFunctional Requirements

NFR1: Produkt musi pobierać sekret dostępu do Asany wyłącznie z lokalnych zmiennych środowiskowych.
NFR2: Produkt nie może ujawniać wartości `ASANA_ACCESS_TOKEN` w logach, odpowiedziach narzędzi ani komunikatach błędów.
NFR3: Produkt nie może wymagać publicznego endpointu HTTP do działania.
NFR4: Produkt musi domyślnie ograniczać powierzchnię operacyjną do jawnie zdefiniowanych narzędzi V1.
NFR5: Produkt musi umożliwiać dodatkowe ograniczenie zakresu dostępu przez opcjonalne zmienne środowiskowe dla workspace lub projektów.
NFR6: Domyślne logowanie nie może zawierać pełnych treści wrażliwych komentarzy ani notatek tasków, jeśli nie jest to niezbędne do diagnostyki.
NFR7: Produkt musi obsługiwać błędy `401`, `403`, `404` i `429` w sposób przewidywalny i czytelny dla użytkownika.
NFR8: Produkt musi respektować nagłówek `Retry-After` przy odpowiedziach rate limitingu Asany.
NFR9: Produkt może stosować wyłącznie ograniczony retry dla błędów chwilowych i nie może wykonywać nieskończonych prób.
NFR10: Operacje zapisu muszą być potwierdzane przez bezpośrednią odpowiedź endpointu lub odczyt `get_task(gid)`, a nie wyłącznie przez natychmiastowy search.
NFR11: Produkt musi zachowywać spójność kontraktu odpowiedzi także w przypadkach błędów operacyjnych.
NFR12: Typowe operacje odczytu powinny odpowiadać wystarczająco szybko, aby nie rozbijać interaktywnego workflow użytkownika w Codexie.
NFR13: Walidacja wejścia i formatowanie odpowiedzi nie mogą wprowadzać zauważalnego narzutu względem czasu odpowiedzi samej Asany.
NFR14: Produkt powinien zwracać tylko niezbędne pola, aby minimalizować szum i opóźnienia po stronie modelu.
NFR15: Produkt musi być zgodny z uruchamianiem jako lokalny serwer MCP przez `stdio` w Codexie.
NFR16: Produkt musi dać się skonfigurować przez lokalny lub użytkownikowy `config.toml` Codexa z użyciem ścieżki absolutnej.
NFR17: Produkt musi utrzymywać stabilny kontrakt wejść i wyjść dla wszystkich siedmiu narzędzi V1.
NFR18: Produkt musi zachować kompatybilność z Asana API w zakresie endpointów i pól niezbędnych dla V1.
NFR19: Produkt musi mieć czytelną strukturę kodu rozdzielającą warstwę MCP, klienta Asany, walidację, mapowanie danych i obsługę błędów.
NFR20: Produkt musi posiadać dokumentację instalacji, konfiguracji i podstawowego troubleshootingu.
NFR21: Produkt musi posiadać testy pokrywające walidację wejść, mapowanie odpowiedzi i podstawowe przypadki błędów API.
NFR22: Produkt musi umożliwiać bezpieczne rozszerzanie o kolejne narzędzia bez naruszania istniejącego kontraktu V1.

### Additional Requirements

- Epic 1 Story 1 should initialize a custom minimal TypeScript MCP server skeleton using the official MCP TypeScript SDK rather than a framework-heavy starter.
- The implementation must preserve a stateless runtime model in MVP and must not introduce a database or caching layer.
- All Asana communication must go through a dedicated `asanaClient` abstraction.
- Tool handlers must remain thin and delegate validation, retry, error normalization, and DTO mapping to shared layers.
- Input validation must be schema-driven at the tool boundary.
- The codebase must enforce a fixed 7-tool V1 contract and must not include a generic Asana passthrough request tool.
- Logging must be structured and redacted, with no secret leakage and no default logging of full comments or notes.
- Post-write verification must use direct write responses or `get_task(gid)`, not immediate search as the sole verification path.
- The root source structure must separate `server.ts`, `config.ts`, `clients/`, `tools/`, `schemas/`, and `utils/`.
- The project must ship example configuration artifacts such as `.env.example` and `.codex/config.toml.example`.
- The build output must target `dist/server.js` for Codex MCP execution.
- Integration-oriented tests must exist for each supported tool flow.

### UX Design Requirements

No dedicated UX design document was provided. For this project, operator experience requirements remain captured through PRD and architecture constraints around setup, configuration, errors, examples, and troubleshooting rather than a separate UI artifact.

### FR Coverage Map

FR1: Epic 1 - Local MCP foundation and runtime bootstrap
FR2: Epic 1 - Codex local configuration support
FR3: Epic 1 - `stdio`-only transport
FR4: Epic 1 - No public HTTP surface
FR5: Epic 1 - Single-user local runtime
FR6: Epic 1 - PAT environment authentication
FR7: Epic 1 - Optional default workspace configuration
FR8: Epic 1 - Optional project scope restriction
FR9: Epic 1 - Unauthorized startup and runtime rejection
FR10: Epic 1 - No generic passthrough request tool
FR11: Epic 2 - Workspace discovery
FR12: Epic 2 - Project discovery
FR13: Epic 2 - Archived project filtering
FR14: Epic 2 - Minimal workspace and project DTOs
FR15: Epic 2 - Workspace access and not-found handling
FR16: Epic 2 - Task search
FR17: Epic 2 - Workspace-scoped search
FR18: Epic 2 - Optional project filter on search
FR19: Epic 2 - Search by text, status, assignee, and dates
FR20: Epic 2 - Search result limiting
FR21: Epic 2 - Task detail retrieval by gid
FR22: Epic 2 - Minimal task detail DTO
FR23: Epic 2 - Task not-found handling
FR24: Epic 2 - `get_task` as source of truth
FR25: Epic 3 - Task creation
FR26: Epic 3 - Optional project assignment on create
FR27: Epic 3 - Optional create fields
FR28: Epic 3 - Create result DTO
FR29: Epic 3 - Task update
FR30: Epic 3 - Update supported fields
FR31: Epic 3 - Update result DTO
FR32: Epic 3 - Post-write verification without search-only dependence
FR33: Epic 3 - Comment creation
FR34: Epic 3 - Comment success confirmation
FR35: Epic 3 - Comment task link return
FR36: Epic 3 - Search-confirm-comment workflow
FR37: Epic 1 - Boundary validation
FR38: Epic 1 - Date format validation
FR39: Epic 1 - Validation error responses
FR40: Epic 2, Epic 3, Epic 4 - Normalized operational errors
FR41: Epic 2, Epic 3, Epic 4 - Unauthorized/forbidden/not-found/rate-limit messaging
FR42: Epic 2, Epic 3, Epic 4 - Bounded retry behavior
FR43: Epic 2, Epic 3 - Search consistency constraints respected
FR44: Epic 2, Epic 3 - Minimal outputs only
FR45: Epic 1, Epic 4 - No token leakage in standard responses
FR46: Epic 1 - Install and run documentation
FR47: Epic 1 - `config.toml` example
FR48: Epic 4 - Tool contract documentation
FR49: Epic 4 - Workflow examples for Codex
FR50: Epic 4 - Adoption path from manual / ad hoc usage

## Epic List

### Epic 1: Local MCP Foundation & Safe Configuration
Users can install, configure, and run the local MCP server in Codex with valid Asana authentication and predictable startup behavior.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR9, FR10, FR37, FR38, FR39, FR45, FR46, FR47

### Epic 2: Read-Only Asana Discovery & Task Inspection
Users can discover workspaces and projects, search tasks, and inspect task details safely from Codex without leaving their workflow.
**FRs covered:** FR11, FR12, FR13, FR14, FR15, FR16, FR17, FR18, FR19, FR20, FR21, FR22, FR23, FR24, FR40, FR41, FR42, FR43, FR44

### Epic 3: Controlled Task Mutation & Comment Workflows
Users can create tasks, update tasks, and add comments with reliable confirmation and safe operational behavior.
**FRs covered:** FR25, FR26, FR27, FR28, FR29, FR30, FR31, FR32, FR33, FR34, FR35, FR36, FR40, FR41, FR42, FR43, FR44

### Epic 4: Operational Hardening, Testing & Developer Enablement
Users can trust, troubleshoot, validate, and extend the connector through clear docs, stable contracts, safe logging, and comprehensive test coverage.
**FRs covered:** FR48, FR49, FR50

## Epic 1: Local MCP Foundation & Safe Configuration

Users can install, configure, and run the local MCP server in Codex with valid Asana authentication and predictable startup behavior.

### Story 1.1: Initialize Minimal MCP TypeScript Project

As a technical operator,
I want a minimal TypeScript MCP server skeleton initialized,
So that the project starts from a supported local foundation rather than ad hoc files.

**Acceptance Criteria:**

**Given** a new repository for the MCP connector
**When** the project is initialized
**Then** it uses a custom minimal TypeScript setup with the official MCP SDK instead of a framework-heavy starter
**And** the repository contains `package.json`, `tsconfig.json`, `src/server.ts`, `.env.example`, and `.gitignore`

**Given** the initialized project
**When** a developer installs dependencies and runs the configured development command
**Then** the MCP server boots successfully in local development mode
**And** the compiled runtime target is defined as `dist/server.js`

### Story 1.2: Implement Configuration Loading and Startup Validation

As a technical operator,
I want the server to validate configuration at startup,
So that invalid or unsafe runtime states fail early with clear messages.

**Acceptance Criteria:**

**Given** required environment variables are missing or invalid
**When** the server starts
**Then** startup fails with a readable configuration error
**And** the failure does not expose secret values

**Given** optional scope-limiting configuration is provided
**When** the server starts
**Then** the configuration is loaded and made available to tool execution
**And** the server does not expose a generic Asana passthrough tool

### Story 1.3: Establish Shared Validation, Error, Logging, and Retry Foundations

As a development agent,
I want shared infrastructure for validation, errors, logging, and retry,
So that every tool follows the same safety and operability rules.

**Acceptance Criteria:**

**Given** shared utility modules are implemented
**When** a tool consumes them
**Then** input validation occurs before any Asana API call
**And** date and scalar constraints are reusable across tool schemas

**Given** an external API failure or rate limit occurs
**When** the shared client utilities handle the failure
**Then** the error is normalized into a consistent internal shape
**And** bounded retry respects `Retry-After` where applicable

**Given** runtime events are logged
**When** logs are emitted
**Then** they use structured redacted logging
**And** token values and full sensitive note or comment bodies are not logged by default

### Story 1.4: Provide Local Installation and Codex Configuration Guidance

As a technical operator,
I want clear installation and Codex configuration documentation,
So that I can connect the server locally without reverse-engineering setup details.

**Acceptance Criteria:**

**Given** a new user of the connector
**When** they open the project documentation
**Then** they can follow documented steps to install dependencies, build the server, and run it locally
**And** the docs include a concrete `.codex/config.toml` example using an absolute path

**Given** the documented configuration artifacts
**When** the user copies the example values
**Then** they can provide `ASANA_ACCESS_TOKEN` and optional scope-limiting configuration correctly
**And** the docs describe the intended local-only runtime model

## Epic 2: Read-Only Asana Discovery & Task Inspection

Users can discover workspaces and projects, search tasks, and inspect task details safely from Codex without leaving their workflow.

### Story 2.1: List Available Workspaces

As a Codex user,
I want to list available Asana workspaces,
So that I can identify the correct workspace before operating on projects or tasks.

**Acceptance Criteria:**

**Given** valid authentication is configured
**When** the workspace listing tool is invoked
**Then** it returns a simplified list of available workspaces with only required fields
**And** inaccessible or failed requests return normalized readable errors

### Story 2.2: List Projects Within a Workspace

As a Codex user,
I want to list projects for a workspace,
So that I can target the correct project context before searching or mutating tasks.

**Acceptance Criteria:**

**Given** a valid workspace identifier
**When** the project listing tool is invoked
**Then** it returns simplified project results for that workspace
**And** it supports the archived filter when provided

**Given** an invalid or inaccessible workspace identifier
**When** the project listing tool is invoked
**Then** the tool returns a clear not-found or access error
**And** the result does not expose raw Asana payload noise

### Story 2.3: Search Tasks With Supported Filters

As a Codex user,
I want to search tasks using supported filters,
So that I can locate the right task record before reading or changing it.

**Acceptance Criteria:**

**Given** a valid workspace identifier and supported filters
**When** the task search tool is invoked
**Then** it supports text, completion state, assignee, project, and due-date filters
**And** it enforces a controlled result limit

**Given** search results are returned
**When** the tool formats the response
**Then** only the minimal summary DTO fields are returned
**And** the output is suitable for choosing the correct task for a follow-up action

### Story 2.4: Retrieve Detailed Task State by GID

As a Codex user,
I want to retrieve detailed task data by gid,
So that I can confirm the exact current state of a task.

**Acceptance Criteria:**

**Given** a valid task gid
**When** the task detail tool is invoked
**Then** it returns the supported detailed fields defined by the PRD
**And** the result is treated as a trustworthy source of current task state

**Given** an invalid or inaccessible task gid
**When** the task detail tool is invoked
**Then** it returns a normalized not-found or access error
**And** the response remains consistent with the shared error contract

## Epic 3: Controlled Task Mutation & Comment Workflows

Users can create tasks, update tasks, and add comments with reliable confirmation and safe operational behavior.

### Story 3.1: Create New Tasks in Asana

As a Codex user,
I want to create a task in a workspace or project,
So that I can record new work directly from my development workflow.

**Acceptance Criteria:**

**Given** valid create-task input
**When** the create tool is invoked
**Then** it creates a task in the specified workspace
**And** it supports optional project, notes, assignee, and due date fields

**Given** the task is created successfully
**When** the tool returns the result
**Then** it returns a simplified confirmation payload including the new identifier and key state fields
**And** it does not rely on immediate search as the only verification path

### Story 3.2: Update Existing Tasks Safely

As a Codex user,
I want to update an existing task by gid,
So that I can keep task state synchronized with actual implementation progress.

**Acceptance Criteria:**

**Given** a valid task gid and supported update fields
**When** the update tool is invoked
**Then** it updates the supported fields only
**And** it returns a simplified post-update result payload

**Given** the task is updated
**When** verification is required
**Then** the workflow confirms success from the direct write response or a follow-up `get_task(gid)`
**And** it does not treat immediate search as the sole proof of success

### Story 3.3: Add Comments to Existing Tasks

As a Codex user,
I want to add a comment to an existing task,
So that I can leave operational context or follow-up requests without leaving Codex.

**Acceptance Criteria:**

**Given** a valid task gid and comment text
**When** the comment tool is invoked
**Then** it creates the comment on the target task
**And** it returns a readable confirmation result

**Given** a task link is available after comment creation
**When** the result is returned
**Then** the task link is included in the response
**And** the workflow supports prior search-and-confirm before commenting on ambiguous tasks

### Story 3.4: Enforce Safe Write-Time Error Handling and Minimal Output Contracts

As a Codex user,
I want write operations to fail safely and predictably,
So that task mutations do not create ambiguity or unsafe side effects.

**Acceptance Criteria:**

**Given** write operations encounter unauthorized, forbidden, not-found, or rate-limited conditions
**When** the mutation tool handles the failure
**Then** the user receives a normalized action-oriented error
**And** the tool does not expose raw API internals or secrets

**Given** a successful write operation
**When** the response is returned
**Then** only minimal confirmation fields are included
**And** the response stays consistent with the shared DTO and error contracts

## Epic 4: Operational Hardening, Testing & Developer Enablement

Users can trust, troubleshoot, validate, and extend the connector through clear docs, stable contracts, safe logging, and comprehensive test coverage.

### Story 4.1: Add Integration-Focused Test Coverage for All Supported Tools

As a maintainer,
I want integration-oriented tests for each tool flow,
So that regressions in contracts, validation, and API interaction are caught before release.

**Acceptance Criteria:**

**Given** the supported tool set
**When** the test suite is implemented
**Then** each V1 tool has integration-focused coverage for success and key failure scenarios
**And** tests cover validation, mapping, and normalized error handling expectations

### Story 4.2: Harden Runtime Safety and Observability

As a maintainer,
I want consistent logging, retry, and operational safeguards verified end-to-end,
So that the connector is trustworthy under real external API conditions.

**Acceptance Criteria:**

**Given** runtime safety rules from the architecture
**When** the hardening story is complete
**Then** logging redaction, retry constraints, and normalized error behavior are consistently applied across all tools
**And** there is no path that leaks token values or bypasses the shared safety layers

### Story 4.3: Document Tool Contracts and Recommended Codex Workflows

As a technical operator,
I want explicit documentation for tool inputs, outputs, and usage patterns,
So that I can use and troubleshoot the connector without guessing its contract.

**Acceptance Criteria:**

**Given** the implemented V1 tools
**When** documentation is reviewed
**Then** each tool’s supported inputs, outputs, and intended usage are documented
**And** example Codex workflows are provided for read, create, update, and comment scenarios

### Story 4.4: Document Adoption Path and Extension Guardrails

As a maintainer,
I want a documented path for adoption and future extension,
So that the connector can evolve without breaking the MVP contract.

**Acceptance Criteria:**

**Given** the project documentation set
**When** the adoption and extension guidance is completed
**Then** it explains how to move from manual Asana usage or ad hoc scripts to the connector workflow
**And** it documents guardrails for adding new tools without breaking the V1 contract

## Final Validation Results

### Coverage Validation

- All FRs are mapped to at least one epic in the FR Coverage Map.
- Epic 1 Story 1 uses the architecture-selected custom minimal TypeScript MCP starter.
- No story introduces a database or cache before a validated need exists.
- Cross-cutting concerns from architecture are represented in shared foundation and hardening stories.

### Story Quality Validation

- Stories are sized to be completable by a single dev agent.
- Stories within each epic build only on earlier stories and do not require future stories.
- Each story contains explicit Given/When/Then acceptance criteria.
- Epic structure delivers user value instead of technical milestone-only work.

### Readiness Assessment

- Epic structure is aligned with the PRD and architecture.
- Story flow supports sequential implementation without forward dependencies.
- The document is ready to drive implementation planning and story execution.

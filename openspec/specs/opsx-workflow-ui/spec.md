# opsx-workflow-ui Specification

## Purpose

Define OpenSpecUI behavior so OPSX workflow UI is kernel-first, CLI-aligned, and strictly reactive for supported OpenSpec CLI projects.

## Requirements

### Requirement: Kernel-First OPSX Read Model

OpenSpecUI SHALL serve OPSX read data from the in-memory kernel state, with CLI/file-system work performed by
reactive kernel streams. For admitted OpenSpec CLI 1.12 sessions, status-list loading MAY use the single-spawn
`status --all` batch transport behind the capability gate; the `opsx-status-list` Work identity, per-change
reactive dependencies, planning-completion semantics, and Apply progress semantics SHALL remain identical to
the per-change transport. Sessions without the batch capability, including page-level bypasses of retired
lines, SHALL keep the per-change transport.

#### Scenario: Serve reads from memory state

- **GIVEN** OPSX data has been warmed or ensured in kernel streams
- **WHEN** any OPSX read endpoint is requested
- **THEN** the server SHALL read from kernel memory state
- **AND** SHALL NOT run duplicate ad-hoc read logic in router handlers

#### Scenario: Recover from warmup failure

- **GIVEN** kernel warmup fails due to transient CLI or file-system issues
- **WHEN** a later request requires OPSX data
- **THEN** the kernel SHALL allow re-warm/re-ensure
- **AND** SHALL NOT remain permanently locked in a failed warmup state

#### Scenario: Batch transport preserves projection identity

- **GIVEN** an admitted OpenSpec CLI 1.12 session loads the full status list in one spawn
- **WHEN** the batch envelope is projected
- **THEN** the `opsx-status-list` Work identity and per-change dependencies SHALL match the per-change
  transport's semantics
- **AND** a per-change load failure SHALL surface as that change's evidence without failing unrelated changes

#### Scenario: Non-batch sessions keep the serial path

- **GIVEN** a session without the batch capability, such as a page-level bypass of a retired stable 1.10.x
  executable, loads the status list
- **WHEN** statuses are fetched
- **THEN** the kernel SHALL use the per-change transport
- **AND** SHALL NOT invoke `--all`

### Requirement: CLI-Driven Artifact Status

Artifact state SHALL preserve OpenSpec 1.7 `done`, `ready`, `blocked`, and `skipped` values plus exact dependency
arrays. `skipped` SHALL be dependency-satisfied but SHALL NOT imply a physical artifact or completed work.

#### Scenario: Render artifact readiness from CLI

- **GIVEN** an active change exists
- **WHEN** OpenSpecUI requests status
- **THEN** the UI SHALL display each artifact with CLI-provided `done/ready/blocked` status
- **AND** SHALL NOT infer readiness from local file parsing

#### Scenario: Refresh status reactively

- **GIVEN** files under `openspec/changes/` change
- **WHEN** watcher events are observed by reactive streams
- **THEN** status streams SHALL re-execute and push updated artifact states

#### Scenario: Render an intentionally skipped artifact

- **GIVEN** Status reports `status: skipped`
- **WHEN** the Change workflow is rendered
- **THEN** the artifact SHALL be identified as intentionally skipped
- **AND** SHALL NOT expose Create, Edit, or missing-file actions
- **AND** dependent ready artifacts SHALL remain actionable when all other requirements are satisfied

### Requirement: CLI-Driven Artifact Instructions

Workflow actions SHALL consume the exact selected-Root instruction contract for artifacts, Apply, and Archive.

#### Scenario: Load instructions for selected artifact

- **GIVEN** a user selects an artifact in the graph
- **WHEN** OpenSpecUI requests instructions
- **THEN** the UI SHALL render CLI-provided template, dependencies, and output path
- **AND** SHALL display blocking dependencies reported by CLI

#### Scenario: Persist artifact output by outputPath

- **GIVEN** instructions specify an output path
- **WHEN** the user saves artifact content
- **THEN** the UI SHALL write to the CLI-provided output path
- **AND** trigger status refresh

#### Scenario: Load apply instructions with multiple context files

- **GIVEN** OpenSpec CLI reports apply `contextFiles` with one or more paths per artifact id
- **WHEN** the kernel warms apply instructions
- **THEN** OpenSpecUI SHALL preserve every CLI-provided context file path
- **AND** legacy single-path values SHALL be normalized into one-item path arrays

#### Scenario: Compose Apply with runtime inputs

- **WHEN** Apply is invoked
- **THEN** the Agent/CLI composition SHALL include CLI-provided project `context` and Apply `operationGuidance`
- **AND** preserve their provenance separately from artifact rules

#### Scenario: Compose Archive with runtime inputs

- **WHEN** Archive is invoked
- **THEN** the action SHALL first consume Archive Instructions for the selected Root
- **AND** include CLI-provided `context` and Archive `operationGuidance`
- **AND** SHALL NOT substitute Status evidence

### Requirement: Config-Centered Schema Metadata

OpenSpecUI SHALL expose configuration and schema metadata through a single config bundle subscription path.

#### Scenario: Load config bundle in one subscription

- **GIVEN** the user opens Config or Schemas view
- **WHEN** the frontend subscribes to the config bundle
- **THEN** the server SHALL return schemas plus schema detail/resolution maps in one payload stream

#### Scenario: No split schema subscription path

- **GIVEN** config bundle exists
- **WHEN** schema metadata is consumed by frontend pages
- **THEN** frontend SHALL NOT depend on legacy split schema subscriptions for list/detail/resolution

#### Scenario: Progressive schema readiness

- **GIVEN** schema detail/resolution for some schemas is still warming
- **WHEN** config bundle is emitted
- **THEN** those entries MAY be `null` initially
- **AND** SHALL be updated reactively when streams become ready

### Requirement: Schema and Project Configuration Visibility

OpenSpecUI SHALL surface schema, template, and configuration data in the Config view.

#### Scenario: Display available schemas

- **GIVEN** the project contains built-in or local schemas
- **WHEN** the Config view queries `openspec schemas --json`
- **THEN** the UI SHALL list schemas with their descriptions and source metadata

#### Scenario: Display a schema definition

- **GIVEN** a user selects a schema
- **WHEN** the UI resolves the schema path via `openspec schema which --json`
- **THEN** the UI SHALL display artifact definitions, dependencies, and apply requirements from schema.yaml

#### Scenario: Display template mappings

- **GIVEN** template mappings are available
- **WHEN** the Config view calls `openspec templates --json`
- **THEN** the UI SHALL list artifacts with their template paths and sources within schema detail

#### Scenario: Display project configuration

- **GIVEN** `openspec/config.yaml` exists
- **WHEN** the Config view loads
- **THEN** the UI SHALL render the configuration content
- **AND** indicate if the file is missing

#### Scenario: Edit project configuration

- **GIVEN** config.yaml exists
- **WHEN** the user enters Edit mode
- **THEN** the UI SHALL allow editing and Save/Cancel

#### Scenario: Edit schema assets when allowed

- **GIVEN** a schema source is project or user
- **WHEN** the user opens schema.yaml or a template
- **THEN** the UI SHALL allow editing with explicit Save/Cancel

#### Scenario: Prevent edits to package sources

- **GIVEN** a schema source is package
- **WHEN** the user opens schema.yaml or templates
- **THEN** the UI SHALL render read-only content

### Requirement: OPSX Command Alignment

OpenSpecUI SHALL expose only `/opsx:*` commands and map each action to official CLI commands.

#### Scenario: Present OPSX actions in UI

- **GIVEN** a change is active
- **WHEN** user opens action panel
- **THEN** UI SHALL list `/opsx:new`, `/opsx:continue`, `/opsx:ff`, `/opsx:apply`, `/opsx:verify`, `/opsx:sync`, `/opsx:archive`, `/opsx:bulk-archive`, and `/opsx:onboard`
- **AND** SHALL NOT display legacy `/openspec:*` commands

#### Scenario: Execute CLI-backed action

- **GIVEN** user triggers an OPSX action
- **WHEN** action runs
- **THEN** OpenSpecUI SHALL execute corresponding CLI command
- **AND** stream output to terminal panel

### Requirement: OPSX Agent Invocation Modes

OpenSpecUI SHALL support both compose-mode and command-mode agent handoff for OPSX workflows, with compose mode as the default.

#### Scenario: Persist invocation preference

- **GIVEN** the user changes OPSX agent invocation mode
- **WHEN** OpenSpecUI saves runtime settings
- **THEN** the preference SHALL be persisted as `opsx.agentInvocationMode`
- **AND** default `compose` values SHALL NOT require a persisted config file

#### Scenario: Quick Propose uses compose by default

- **GIVEN** the invocation mode is unset or `compose`
- **WHEN** the user sends Quick Propose to a terminal
- **THEN** OpenSpecUI SHALL send a self-contained compose prompt for the OpenSpec propose workflow
- **AND** SHALL NOT require `/opsx:propose` to be installed

#### Scenario: Command-equivalent actions honor command mode

- **GIVEN** `opsx.agentInvocationMode` is `command`
- **WHEN** the user dispatches Quick Propose, apply, or archive to an agent terminal
- **THEN** OpenSpecUI SHALL send the corresponding `/opsx:*` command payload

#### Scenario: Artifact-specific actions fall back to compose

- **GIVEN** `opsx.agentInvocationMode` is `command`
- **WHEN** the user dispatches a selected-artifact continue or fast-forward action
- **THEN** OpenSpecUI SHALL keep compose mode
- **AND** SHALL explain that selected artifact context requires compose mode

### Requirement: Skills-Based Tool Detection

Agent integration detection SHALL model OpenSpec 1.7 delivery capabilities and physical artifacts rather than
assuming every tool has the same skills and command layout.

#### Scenario: Detect configured tools via skills

- **GIVEN** a tool has a skills directory configured
- **WHEN** UI checks tool configuration
- **THEN** the tool SHALL be treated as configured only if `skills/<skill>/SKILL.md` exists

#### Scenario: Refresh tool status on skills changes

- **GIVEN** a skills directory changes
- **WHEN** watcher detects the change
- **THEN** UI SHALL refresh tool detection state

#### Scenario: Detect Codex skills-only delivery

- **GIVEN** OpenSpec-managed Codex skills are current and no managed Codex command artifacts exist
- **WHEN** Agent state is projected
- **THEN** Codex SHALL be initialized and current for skills-only delivery
- **AND** missing command files SHALL NOT create a partial state

#### Scenario: Report migration and cleanup

- **GIVEN** OpenSpec-managed artifacts remain in a retired or renamed tool location
- **WHEN** Agent state is projected
- **THEN** the UI SHALL identify the exact migration/cleanup requirement
- **AND** SHALL NOT delete artifacts until the official CLI operation is explicitly executed

#### Scenario: Preserve complete 1.7 inventory

- **WHEN** the Agent registry is listed
- **THEN** CodeArts Agent, Hermes, ZCode, Devin alias behavior, Qwen Markdown command format, and all other official
  1.7 tools SHALL preserve their declared capability and physical metadata

### Requirement: CLI Health and Version Enforcement

OpenSpecUI SHALL block OPSX usage when required CLI capability is missing.

#### Scenario: CLI unavailable

- **GIVEN** CLI is missing
- **WHEN** OpenSpecUI initializes
- **THEN** UI SHALL present a blocking notice with install/upgrade guidance
- **AND** prevent OPSX actions until resolved

#### Scenario: Enforce OpenSpecUI 3.x CLI compatibility

- **GIVEN** OpenSpecUI 3.x evaluates a project runtime
- **WHEN** compatibility is evaluated
- **THEN** UI SHALL accept OpenSpec CLI `>=1.2.0 <1.4.0`
- **AND** SHALL treat OpenSpec CLI `>=1.3.0 <1.4.0` as the current target line
- **AND** SHALL treat OpenSpec CLI `>=1.2.0 <1.3.0` as legacy-compatible
- **AND** SHALL block versions outside `>=1.2.0 <1.4.0`

#### Scenario: Missing project config or required skills

- **GIVEN** `openspec/config.yaml` or required skills are missing
- **WHEN** UI initializes
- **THEN** UI SHALL prompt user to run `openspec init` or `openspec update`

### Requirement: Reactive Refresh Pipeline and Error Behavior

OpenSpecUI SHALL refresh via reactive watcher-driven streams and preserve last-known-good data on refresh failures.

#### Scenario: Change metadata update triggers refresh

- **GIVEN** `.openspec.yaml` changes for an active change
- **WHEN** watcher event is received
- **THEN** status/instructions streams SHALL refresh

#### Scenario: Schema file updates trigger refresh

- **GIVEN** files under `openspec/schemas/` change
- **WHEN** watcher event is received
- **THEN** config bundle and related schema streams SHALL refresh

#### Scenario: CLI error during reactive refresh

- **GIVEN** a CLI command fails during refresh
- **WHEN** UI receives the error
- **THEN** UI SHALL keep previous successful data
- **AND** show an actionable error with retry

#### Scenario: Instructions refresh failure

- **GIVEN** instruction retrieval fails after previously successful load
- **WHEN** UI receives the failure
- **THEN** UI SHALL keep previous instruction content visible
- **AND** mark it as stale until a successful refresh arrives

### Requirement: Schema-Neutral Entity Detail Model

OpenSpecUI SHALL expose active and archived OPSX detail data as schema-neutral entities whose primary truth is their readable file tree.

#### Scenario: Entity identity is directory identity

- **GIVEN** a directory exists at `openspec/changes/<change-id>` or `openspec/changes/archive/<archive-id>`
- **WHEN** OpenSpecUI reads detail data for that id and stage
- **THEN** the entity SHALL be considered present
- **AND** root `proposal.md`, `tasks.md`, `design.md`, or `specs/**/spec.md` SHALL NOT be required for entity existence

#### Scenario: Entity detail preserves readable files

- **GIVEN** an OPSX entity directory contains readable files
- **WHEN** OpenSpecUI builds entity detail
- **THEN** the detail SHALL include those files with paths relative to the entity root
- **AND** it SHALL include hidden metadata files when readable

#### Scenario: Schema metadata is optional

- **GIVEN** `.openspec.yaml` is missing, invalid, or references a schema that cannot be resolved
- **WHEN** OpenSpecUI builds entity detail
- **THEN** it SHALL still return entity detail with readable files
- **AND** it SHALL attach non-fatal diagnostics describing the metadata or schema issue

### Requirement: Shared OPSX Entity Utilities

OpenSpecUI SHALL centralize OPSX entity detail construction in shared utility functions used by live server, static export, and static runtime code.

#### Scenario: Single artifact matching implementation

- **GIVEN** live mode, static export, and static runtime need to match files to schema artifact output paths
- **WHEN** they build or consume OPSX entity detail
- **THEN** they SHALL use the same shared artifact matching semantics
- **AND** they SHALL NOT maintain separate hardcoded fallback mappings for proposal, tasks, design, or delta specs

#### Scenario: Archive surfaces consume entity file truth

- **GIVEN** an archive is surfaced in detail, search, dashboard, static export, or static runtime
- **WHEN** OpenSpecUI needs objective archive content or archive existence
- **THEN** it SHALL use the schema-neutral entity file model
- **AND** it SHALL NOT depend on parsing a legacy spec-driven `Change` projection

#### Scenario: Direct and glob artifact outputs

- **GIVEN** a schema artifact output path is either a direct path or a glob pattern
- **WHEN** entity files are matched to artifacts
- **THEN** direct paths SHALL match normalized relative file paths
- **AND** glob paths SHALL match normalized relative file paths deterministically

#### Scenario: Tolerant schema detail parsing

- **GIVEN** schema YAML contains fields unknown to the current OpenSpecUI version
- **WHEN** OpenSpecUI parses schema detail for entity display
- **THEN** it SHALL preserve supported artifact identity and output path fields when possible
- **AND** it SHALL report unsupported or invalid portions as diagnostics instead of discarding the entity

### Requirement: Generic Document Identity for Artifacts

OpenSpecUI SHALL identify schema artifact documents through a generic artifact document kind.

#### Scenario: Build artifact document ref

- **GIVEN** an entity artifact file is processed for view, search, or export
- **WHEN** OpenSpecUI calls `onReadDocument`
- **THEN** the document ref SHALL use `kind: "artifact"`
- **AND** it SHALL include stage, change id, concrete relative path, schema name when known, artifact id when known, and artifact output path when known

#### Scenario: Preserve legacy document kinds only as explicit file identities

- **GIVEN** a file path is `proposal.md`, `tasks.md`, `design.md`, or `specs/<id>/spec.md`
- **WHEN** that file is read outside schema artifact context
- **THEN** OpenSpecUI MAY expose the legacy document kind for that explicit file
- **AND** it SHALL NOT require those legacy kinds to build entity detail

### Requirement: Explicit Planning Completion Projection

For admitted OpenSpec CLI 1.12.x, OpenSpecUI SHALL project `isPlanningComplete` as the completion
fact for planning artifacts. It SHALL NOT use planning completion to claim implementation task completion,
validation, sync, archive, or release readiness. The retained `isComplete` field MAY be preserved as raw CLI
evidence but SHALL not become an ambiguous user-facing completion authority.

#### Scenario: Planning is complete while implementation work remains

- **GIVEN** Status reports `isPlanningComplete: true`
- **AND** Apply Instructions report remaining tasks
- **WHEN** the Change is rendered
- **THEN** OpenSpecUI SHALL identify planning as complete
- **AND** SHALL continue to show implementation progress as incomplete

### Requirement: CLI Apply Progress Is Authoritative

OpenSpecUI SHALL preserve CLI-owned implementation progress from both the Change-list task summary and
`instructions apply --json` `progress.total`, `progress.complete`, and `progress.remaining` when those projections
are available. Change List, Dashboard, and ReadonlyKanban MAY show the CLI list summary as `completed/total` and a
proportional visual signal. Detail SHALL show the source-attributed Apply progress when Apply Instructions are loaded.
The actionable `tasks` list and locally parsed checklists SHALL remain separate projections and SHALL NOT redefine the
CLI progress denominator or phase.

#### Scenario: Planning completion does not hide applied CLI work

- **GIVEN** Status reports `isPlanningComplete: true`
- **AND** CLI task evidence reports `completedTasks: 31` and `totalTasks: 33`
- **WHEN** a Change is rendered in Change List or Dashboard
- **THEN** the phase SHALL be `Applying`
- **AND** the row SHALL show `Tasks 31/33`
- **AND** the row MAY show a proportional progress signal
- **AND** it SHALL NOT show `Planning Complete` as the only phase signal

#### Scenario: CLI list summary remains valid before Detail Apply Instructions load

- **GIVEN** Change List has a CLI-owned task summary but Detail Apply Instructions have not been loaded
- **WHEN** the Change row renders
- **THEN** the row MAY show the CLI `completed/total` summary and proportional signal
- **AND** the summary SHALL be labeled or attributable to the CLI

#### Scenario: Aggregate Status loading does not mask CLI Apply evidence

- **GIVEN** a Change List or Dashboard primary row carries CLI `completedTasks: 31` and `totalTasks: 33`
- **AND** the separately admitted aggregate Status projection has not returned for that Change
- **WHEN** the row first renders
- **THEN** its phase SHALL be `Applying`, not `Unknown`
- **AND** it SHALL expose CLI `Tasks 31/33`
- **AND** artifact status MAY remain visibly loading or unavailable without relabeling the CLI Apply fact

#### Scenario: Blank task description remains in CLI progress

- **GIVEN** a supported CLI reports a checkbox task with an empty description that is omitted from `tasks`
- **WHEN** Apply progress is projected
- **THEN** the displayed implementation total SHALL equal CLI `progress.total`
- **AND** SHALL NOT equal `tasks.length` when they differ

#### Scenario: Indented checkbox task is included

- **GIVEN** a supported CLI reports progress for an indented checkbox task
- **WHEN** Apply progress is projected
- **THEN** the progress total and completion SHALL preserve the CLI result
- **AND** local checklist analytics SHALL not overwrite it

#### Scenario: Tracked analytics never replace CLI evidence

- **GIVEN** a Change has CLI `31/33` evidence and divergent local tracked values `1/100`
- **WHEN** Change List, Dashboard, or ReadonlyKanban renders
- **THEN** the implementation evidence SHALL remain `31/33`
- **AND** the phase and proportional signal SHALL derive from the CLI values
- **AND** `1/100` SHALL NOT be shown as implementation progress

#### Scenario: Missing CLI evidence stays absent

- **GIVEN** a Change has local tracked task data but no CLI task summary
- **WHEN** a list surface renders
- **THEN** it SHALL omit implementation task counts and progress signals
- **AND** it MAY still show planning/artifact status

#### Scenario: List does not relabel tracked analytics as implementation progress

- **GIVEN** Change List has Status and locally tracked task data but has not loaded any CLI task summary
- **WHEN** it renders a Change row
- **THEN** it MAY show planning/artifact workflow phase
- **AND** it SHALL NOT label tracked totals, a tracked percentage, or a tracked completion state as implementation
  task progress

#### Scenario: Detail always shows available Apply progress

- **GIVEN** Change Detail has Apply Instructions with a progress payload
- **WHEN** tracked analytics agree with the CLI Apply count
- **THEN** it SHALL display the source-attributed CLI Apply progress
- **AND** tracked analytics SHALL remain absent or clearly secondary unless divergence requires comparison

### Requirement: Pinned Workflow Fixtures Are Executable

OpenSpecUI SHALL prove each accepted workflow contract against the pinned OpenSpec 2.5.0 executable and capability-boundary rejections with the retained 2.4.2 below-admitted executable. Historical carry-forward controls MAY appear where a fixture names them. A hand-authored payload SHALL NOT establish CLI support, and a retired line's fixture SHALL NOT be reused as positive evidence.

#### Scenario: Both supported lines preserve planning/task separation

- **GIVEN** the pinned workflow fixture matrix runs against the pinned 2.5.0 executable and the retained
  2.4.2 below-admitted boundary control
- **WHEN** it evaluates Status and Apply Instructions on the pinned positive line
- **THEN** the 2.5.0 executable SHALL satisfy the typed planning-completion and progress contracts
- **AND** the boundary executable SHALL NOT be consulted for positive contract evidence

#### Scenario: Capability boundaries are executable facts

- **GIVEN** the retained pinned 2.4.2 executable is evaluated against the OpenSpecUI 25 admission gate
- **WHEN** the fixture matrix asserts the capability boundary
- **THEN** 2.4.2 SHALL be recorded as below-admitted for the v25 window
- **AND** the 2.5-only members SHALL be absent on the 2.4.2 boundary: `trackingFiles` SHALL be absent
  from apply instructions and single-line malformed flow preset metadata SHALL report `change_error`
  (multi-line malformed preset metadata already reports `preset_unreadable` on 2.4.2)
- **AND** the 2.5.0 executable SHALL prove the accepted payloads

#### Scenario: Positive identity is proven, not assumed

- **GIVEN** the pinned bins map names an installed npm alias for the 2.5.0 executable
- **WHEN** the fixture matrix runs
- **THEN** the executable's `--version` identity SHALL be asserted before contract assertions
- **AND** a bins-map entry pointing at another alias SHALL fail that identity assertion

### Requirement: Apply Completion Archive-Separation Fixture Proof

The pinned fixture matrix SHALL prove the OpenSpec 2.5.0 apply `all_done` semantics as an executable
fact: the state value and chain stay unchanged while the instruction reports tracked-task completion and
asks for review or verification before archiving, and the retired archive-readiness phrasing never
appears in the payload.

#### Scenario: all_done reports completion without archive readiness

- **GIVEN** a change whose tracked tasks are all complete on the pinned 2.5.0 executable
- **WHEN** `instructions apply --change <id> --json` is executed
- **THEN** the payload SHALL carry `state: "all_done"` with the CLI's own progress counts
- **AND** the `instruction` SHALL report that all tracked tasks are complete and ask for review or
  verification before archiving
- **AND** the serialized payload SHALL NOT contain the retired `ready to be archived` phrasing

### Requirement: Overlength Requirement Strict-Escalation Fixture Proof

The pinned fixture matrix SHALL prove the OpenSpec 2.5.0 overlength severity as an executable fact: a
requirement description over 500 characters, including an ADDED requirement inside a change, is a
WARNING-level validation issue that leaves non-strict validation green while `--strict` fails.

#### Scenario: Overlength requirements fail strict validation only

- **GIVEN** a change whose ADDED requirement description exceeds 500 characters
- **WHEN** change-scope validation runs without `--strict`
- **THEN** the item SHALL stay valid with the overlength advisory carried as a WARNING-level issue
  naming the delta spec path
- **WHEN** the same validation runs with `--strict`
- **THEN** the exit code SHALL be non-zero and the item SHALL fail on that WARNING

### Requirement: MODIFIED Delta Diff Evidence Surface

Change Detail SHALL present the CLI-provided per-requirement `diff` and `warning` fields for MODIFIED deltas as
evidence when an admitted OpenSpec CLI session with the requirement-diff capability provides them. The display
SHALL render the unified diff body and the exact upstream warning text, SHALL identify the evidence as
CLI-owned, and SHALL degrade to the existing delta presentation when the fields are absent or the session
lacks the capability.

#### Scenario: Render a MODIFIED requirement diff

- **GIVEN** an admitted session with the requirement-diff capability and a change with one MODIFIED delta
  carrying a diff
- **WHEN** Change Detail renders the delta
- **THEN** the diff SHALL be visible in the direct evidence layer with CLI provenance
- **AND** SHALL NOT be recomputed from local parsing

#### Scenario: Degrade without diff evidence

- **GIVEN** a session without the requirement-diff capability, or a delta without diff fields
- **WHEN** Change Detail renders the delta
- **THEN** the existing delta presentation SHALL remain unchanged
- **AND** no fabricated diff or warning SHALL appear

### Requirement: Validation Findings Evidence Surface

The validation evidence surface SHALL render a findings document with its CLI provenance, showing the filtered
item findings with `INFO` presented as an informational class distinct from warnings and errors, and the
preserved full-run totals. It SHALL identify the findings view as filtered (`returnedItems` of `totalItems`)
rather than presenting it as the complete validation result.

#### Scenario: The filtered view is labeled honestly

- **GIVEN** a findings document reports `returnedItems: 1` of `totalItems: 5`
- **WHEN** the findings evidence renders
- **THEN** the surface SHALL show both counts with CLI provenance
- **AND** SHALL NOT present the filtered set as the complete validation result

#### Scenario: Informational findings render distinctly

- **GIVEN** an item carries `INFO` merge-conflict advisory findings while remaining valid
- **WHEN** the findings evidence renders
- **THEN** the findings SHALL appear as informational items, not warnings
- **AND** the item's validity SHALL remain presented as the CLI reported it

### Requirement: Apply Readiness Guidance Surface

Change Detail SHALL present CLI-owned Apply readiness guidance when an admitted OpenSpec CLI session provides
it, as ONE always-visible summary row on the direct status plane: the row names the warning count, the
complete build-order chain, and the owning CLI command, so a predicted validation failure is discoverable
without hover or expansion while the page is not consumed by advisory prose. The exact upstream warning text
SHALL remain on the same direct plane behind one explicit expansion of that row (a Tooltip-only surface is
forbidden). `missingPrerequisites` SHALL stay visually and semantically distinct from blockers. Both SHALL
degrade to the existing presentation when the fields are absent, and neither SHALL gate or relabel the Apply
action itself.

#### Scenario: Warning renders on the direct plane

- **GIVEN** an admitted 1.13 session provides Apply Instructions with the no-delta-specs warning
- **WHEN** Change Detail renders apply guidance
- **THEN** one summary row SHALL be visible in the direct evidence layer naming the warning count and CLI
  provenance without hover
- **AND** the verbatim warning text SHALL become visible with one explicit expansion on the same plane

#### Scenario: Build-order chain is readable evidence

- **GIVEN** Apply Instructions report `missingPrerequisites`
- **WHEN** Change Detail renders apply guidance
- **THEN** the chain SHALL be presented as ordered artifact ids inside the summary row
- **AND** it SHALL NOT be styled or labeled as a blocker when `state` is `ready`

#### Scenario: Degrade without the fields

- **GIVEN** Apply Instructions omit `warnings` and `missingPrerequisites`
- **WHEN** Change Detail renders apply guidance
- **THEN** the existing presentation SHALL remain unchanged
- **AND** no fabricated warning or chain SHALL appear

#### Scenario: Guidance does not gate Apply

- **GIVEN** an Apply Instructions warning is rendered
- **WHEN** Apply availability is evaluated
- **THEN** the Apply action's own gating SHALL remain unchanged
- **AND** the warning SHALL remain advisory evidence, not a UI-side lock

### Requirement: Change List Hygiene Warning Projection

The `opsx-change-list` projection SHALL keep its `entries` and compat `value` actionable-only: an entry
the CLI marked with `nested` is excluded at the kernel projection boundary, and the projection SHALL
carry the CLI's top-level change-list `warnings` as display evidence. The namespace-name set SHALL be a
structural derivation — the `name` of every CLI entry carrying `nested` — never parsed from warning
message text. Change-row builders keep their own id sources and SHALL subtract that set where change
inventories are built: the Changes projection, the Dashboard summary inputs (Kanban inherits), search
change documents, and the Store content projection's independent `list --json` decode. The Changes page
SHALL render the warnings as direct-plane evidence: a visible warning region naming the namespace
directory, the nested change names, and the upstream message verbatim, with CLI-owned provenance and a
generic fallback for unknown warning codes. Dashboard SHALL remain actionable-changes-only and SHALL NOT
render hygiene warnings. While the CLI change-list projection is available, a namespaced directory
SHALL NOT appear as a change row, a CLI task summary, a search change document, a Store content change
entry, or a change-detail navigation target on any surface. When the CLI change list is unavailable,
surfaces SHALL degrade to their existing behavior — rows from local listings remain visible with
absent summaries, including a namespace directory row, because the classification fact is CLI-owned —
and row visibility SHALL NOT become CLI-gated.

#### Scenario: Warnings survive the projection chain

- **GIVEN** an admitted CLI session whose `list --json` returns top-level `warnings` with one
  `nested_change_directory` entry
- **WHEN** the `opsx-change-list` projection settles and the Changes page renders
- **THEN** the warning SHALL be visible on the direct plane with the directory name and verbatim message
- **AND** the namespaced directory SHALL NOT appear among the actionable change rows

#### Scenario: One structural namespace-name set, subtracted at every row source

- **GIVEN** a change list where an entry carries `nested: ["area/alpha"]` while the local directory
  listing also contains `area`
- **WHEN** the kernel projection is built and change inventories are assembled
- **THEN** the entry SHALL be excluded from the actionable `entries` and compat `value`
- **AND** the Changes projection, Dashboard summary inputs, search change documents, and Store content
  changes SHALL subtract the structurally-derived namespace-name set (entry `name`s carrying `nested`)
  from their own id sources
- **AND** an entry carrying `nested` SHALL stay excluded even when top-level `warnings` are absent
- **AND** a warning without a structurally-nested matching entry SHALL exclude nothing, and warning
  message text SHALL never be parsed to infer directory identity
- **AND** no surface SHALL implement a second, divergent derivation of which directories are namespaced

#### Scenario: Row visibility degrades, never gates, on CLI loss

- **GIVEN** a namespaced directory exists and the CLI change-list projection is unavailable
- **WHEN** Changes, Dashboard, search, and Store content render
- **THEN** surfaces SHALL keep their existing behavior (local rows visible, CLI summaries absent)
- **AND** no surface SHALL require the CLI projection to show locally listed changes

#### Scenario: Dashboard stays actionable-only

- **GIVEN** the same admitted session
- **WHEN** the Dashboard renders its Active Changes region
- **THEN** no namespaced directory row and no hygiene warning SHALL appear there
- **AND** actionable change rows SHALL be unaffected

#### Scenario: No navigation into a namespaced directory

- **GIVEN** the Changes page renders a `nested_change_directory` warning for directory `area`
- **WHEN** the user inspects the warning region
- **THEN** no change-detail route entry for `area` SHALL exist
- **AND** OpenSpecUI SHALL NOT attempt to read, write, or repair the nested directories

### Requirement: Apply Tracking Evidence Surface

The Change Detail Apply status region SHALL render CLI task-tracking evidence on the direct plane: each `unavailableTrackingFiles` entry as amber path+reason, and `taskTrackingConfigured === false` as a no-tracking note. From OpenSpec 2.5, `trackingFiles` SHALL be accepted as typed evidence only, never redefining Apply state, progress, or unlock.

#### Scenario: Unreadable tracking files render as direct evidence

- **GIVEN** a Change Detail whose apply instructions carry
  `unavailableTrackingFiles: [{path: "/abs/x/tasks.md", reason: "EACCES: permission denied"}]`
- **WHEN** the detail renders
- **THEN** the Apply status region SHALL be mounted showing the path and the reason verbatim in an amber
  evidence treatment beside the existing warnings/build-order evidence
- **AND** the Apply state chip SHALL still reflect the payload's own `state`

#### Scenario: No-tracking schemas are not missing evidence

- **GIVEN** a Change Detail whose apply instructions carry `taskTrackingConfigured: false` and empty
  `tasks`
- **WHEN** the detail renders
- **THEN** the status region SHALL state that the schema tracks no tasks
- **AND** SHALL NOT present the empty task list as blocked or incomplete work

#### Scenario: Absent members render nothing extra

- **GIVEN** apply instructions decoded from a 1.13.0/1.13.1 payload (neither member present)
- **WHEN** the detail renders
- **THEN** the status region SHALL be exactly what the member-less payload implies today (regression
  guard)

#### Scenario: trackingFiles is evidence, not a gate

- **GIVEN** a decoded 2.5 apply payload carrying `trackingFiles` alongside the CLI's own progress and state
- **WHEN** the Change Detail renders
- **THEN** the Apply presentation SHALL keep the CLI's `state` and progress arithmetic unchanged
- **AND** the member SHALL never enable, disable, or relabel an Apply action

### Requirement: No-Tracking Task Count Scan Presentation

Scan-level task-count presentation SHALL distinguish "the CLI reports no tasks" from incomplete
work without redefining CLI-owned progress evidence. On Change Detail, when the apply projection
carries `taskTrackingConfigured === false` (strictly, never for absent members), the apply progress
badge SHALL keep the literal CLI numbers while lowering its visual weight and appending the
no-tracking qualification to its accessible name and tooltip. On the Changes list, when the CLI
task summary carries `status: "no-tasks"` with `totalTasks === 0`, the row SHALL present a muted
"No tasks" in place of the `Tasks 0/0` count, with a tooltip that keeps the upstream ambiguity
verbatim (the list cannot distinguish an unconfigured `apply.tracks` from an empty tracked list;
the wording SHALL NOT assert either). Absent members and every other status SHALL render exactly
as before. Board/Kanban cards SHALL NOT change (lane placement already carries the phase fact).

#### Scenario: Detail badge degrades, not hides, for untracked schemas

- **GIVEN** a Change Detail whose apply instructions carry `taskTrackingConfigured: false` with
  `progress {0,0,0}`
- **WHEN** the header renders
- **THEN** the badge SHALL still show the literal `0/0` numbers in a muted tone
- **AND** its accessible name and tooltip SHALL append the schema-tracks-no-tasks qualification

#### Scenario: Absent tracking member keeps today's badge

- **GIVEN** apply instructions from a pre-1.13.2 CLI (no `taskTrackingConfigured`)
- **WHEN** the header renders
- **THEN** the badge SHALL render exactly as before, unqualified

#### Scenario: List row reports No tasks for the no-tasks status

- **GIVEN** a Changes row whose CLI task summary carries `status: "no-tasks"` and `totalTasks: 0`
- **WHEN** the row renders
- **THEN** it SHALL show a muted `No tasks` instead of `Tasks 0/0`
- **AND** the tooltip SHALL state the CLI reports no tasks without asserting whether tracking is
  configured
- **AND** rows with any other status or nonzero totals SHALL render exactly as before

### Requirement: Status Advisory Warnings Surface

Change Detail SHALL present CLI-owned status advisory warnings (unrecognized `.openspec.yaml` keys) when an
admitted OpenSpec CLI session provides them, following the Apply-readiness summary-row law: ONE
always-visible summary row naming the warning count and owning CLI command, with the verbatim warning text
one explicit expansion away on the same direct plane. Absent members SHALL degrade silently, and warnings
SHALL NOT gate any action.

#### Scenario: Warning summary renders on the direct plane

- **GIVEN** an admitted 1.14 session provides status warnings
- **WHEN** Change Detail renders its status region
- **THEN** one summary row SHALL be visible naming the warning count with CLI attribution without hover
- **AND** the verbatim warning text SHALL become visible with one explicit expansion

#### Scenario: Degrade without warnings

- **GIVEN** a status payload omits the warnings member
- **WHEN** Change Detail renders
- **THEN** no warning surface SHALL be synthesized

#### Scenario: Warnings never gate actions

- **GIVEN** status warnings are rendered
- **WHEN** Apply or Archive availability is evaluated
- **THEN** action gating SHALL remain unchanged

### Requirement: Project Config Failure Validate Envelope Fixture Proof

The pinned fixture matrix SHALL prove the OpenSpec 2.5.0 project-config failure as an executable fact:
when `openspec/config.yaml` cannot be read or is not valid YAML, `validate` SHALL exit non-zero and answer
with a bare `{ status: [...] }` envelope rather than a report. The envelope SHALL carry the code
`unreadable_config` or `unparseable_config`; its `message` and `fix` SHALL name the absolute config path
(neither is a separate field).

#### Scenario: A broken project config fails validate with the diagnostic envelope

- **GIVEN** a project whose `openspec/config.yaml` is not valid YAML
- **WHEN** `validate --all --json` runs on the pinned 2.5.0 executable
- **THEN** the exit code SHALL be non-zero
- **AND** stdout SHALL be exactly the diagnostic envelope shape (a `status` array, no `items`/`summary`/
  `root`/`version`)
- **AND** the single diagnostic SHALL carry severity `error`, code `unparseable_config`, the absolute
  config path, and a `fix` string
- **WHEN** the same project is validated with `--report findings --json`
- **THEN** the answer SHALL be the same diagnostic envelope, never a `validation-findings` document

#### Scenario: An unreadable project config is its own code

- **GIVEN** a project whose `openspec/config.yaml` exists but cannot be read
- **WHEN** `validate --json` runs on the pinned 2.5.0 executable
- **THEN** the diagnostic code SHALL be `unreadable_config`
- **AND** the message SHALL name the absolute path and the underlying read failure

### Requirement: Healthy Validate Shapes Fixture Proof

The pinned fixture matrix SHALL prove that a healthy project keeps the OpenSpec 2.5.0 validate report and
findings document shapes unchanged, so the failure envelope added by this line stays a distinct decode
branch rather than a reshaped report.

#### Scenario: A healthy project keeps the report shapes

- **GIVEN** a project whose config is absent or valid
- **WHEN** bulk validation and the findings transport run on the pinned 2.5.0 executable
- **THEN** the ordinary report SHALL carry `items`/`summary`/`root`/`version`
- **AND** the findings transport SHALL carry `itemFindings`/`report`/`root`/`summary`
- **AND** neither answer SHALL be mistaken for the diagnostic envelope

### Requirement: Scenario Step Coverage Warning Fixture Proof

The pinned fixture matrix SHALL prove the OpenSpec 2.5.0 scenario step-coverage class as an executable fact:
a counted scenario that has a body but carries no `WHEN`/`GIVEN` step, or no `THEN` step, SHALL be reported
as a WARNING inside the existing finding shape — in change deltas and in main specs — while plain validation
stays green and `--strict` fails.

#### Scenario: Missing steps are warnings that only strict fails on

- **GIVEN** a change whose ADDED requirement carries one complete scenario and three incomplete ones
  (no trigger and no outcome, trigger only, outcome only)
- **WHEN** change-scope validation runs without `--strict`
- **THEN** the item SHALL stay valid and the exit code SHALL be zero
- **AND** exactly the three incomplete scenarios SHALL each carry one `WARNING` naming its scenario and the
  missing step
- **WHEN** the same validation runs with `--strict`
- **THEN** the exit code SHALL be non-zero and the item SHALL fail

#### Scenario: Non-scenario level-4 children stay prose

- **GIVEN** a requirement whose `#### Notes` child has no step markers
- **WHEN** the pinned 2.5.0 executable validates it
- **THEN** the step-coverage check SHALL NOT report that child as an incomplete scenario

#### Scenario: Main-spec scope reports the same class

- **GIVEN** an admitted main spec whose requirement carries a scenario with a body but no THEN step
- **WHEN** `validate --specs` runs on the pinned 2.5.0 executable
- **THEN** the requirement SHALL carry a WARNING naming the missing step
- **AND** the spec SHALL stay valid without `--strict` and fail with it

### Requirement: Unrecognized Delta Section Severity Fixture Proof

The pinned fixture matrix SHALL prove the OpenSpec 2.5.0 verdict for a requirement authored under a header that reads as a delta operation but is not one: validation reports an ERROR and archive refuses the change. A prose section SHALL stay a WARNING with the change valid, and the retained historical 1.16.1 carry-forward boundary SHALL report the same verdicts.

#### Scenario: A near-miss delta header is an error that already fails plain validation

- **GIVEN** a change delta whose requirement sits under `## Add Requirements`
- **WHEN** `validate --json` runs on the pinned 2.5.0 executable without `--strict`
- **THEN** the finding SHALL carry `level: 'ERROR'` and name the requirement and its section
- **AND** the item SHALL be invalid with a non-zero exit code
- **WHEN** the same validation runs with `--strict`
- **THEN** it SHALL fail as well
- **WHEN** `validate --json` runs on the retained historical 1.16.1 carry-forward boundary executable
- **THEN** the same `ERROR` SHALL be reported and the change SHALL be invalid, proving carry-forward

#### Scenario: Prose sections keep the warning

- **GIVEN** the same requirement under `## Notes`
- **WHEN** `validate --json` runs on the pinned 2.5.0 executable
- **THEN** the finding SHALL carry `level: 'WARNING'`
- **AND** the item SHALL remain valid with a zero exit code

#### Scenario: Archive refuses rather than dropping the block

- **GIVEN** a change carrying that unrecognized header
- **WHEN** `archive --json --yes` runs on the pinned 2.5.0 executable
- **THEN** the typed answer SHALL carry `archive: null` and an `error` status whose code is
  `archive_validation_failed`
- **AND** its `fix` SHALL point at `validate` for the requirement-level detail
- **AND** the change SHALL remain unarchived

### Requirement: Section-Heading Closing-Run and Comment Masking Fixture Proof

The pinned fixture matrix SHALL prove the 2.5.0 parser acceptance the CLI contract OpenSpecUI decodes
depends on: an ATX closing `#` run on a section heading is not part of the title, so the section is
recognized and a delta authored under it applies on archive, and the orphan scan masks HTML comments so
a commented-out requirement is not reported. Requirement-name normalization predates this line and SHALL
stay carried-forward evidence.

#### Scenario: Closing runs are not part of a section title

- **GIVEN** a main spec whose requirements section header is `## Requirements ##`
- **WHEN** validation and `show --type spec --json` run on the pinned 2.5.0 executable
- **THEN** the spec SHALL be accepted and the requirement SHALL be projected
- **WHEN** the same `show` runs on the retained historical 1.16.1 carry-forward boundary executable
- **THEN** it SHALL accept the same document, proving the acceptance is carried forward

#### Scenario: Requirement-name normalization is carried forward

- **GIVEN** a requirement heading `### Requirement: Foo ###`
- **WHEN** `show --type spec --json` runs on the pinned 2.5.0 executable
- **THEN** the projected name SHALL be `Foo`, with no closing run
- **AND** the fixture SHALL report this as carried-forward evidence, because the patch only extracted the
  existing normalization

#### Scenario: A closing-run delta header applies

- **GIVEN** a delta spec whose section header is `## ADDED Requirements ##`
- **WHEN** validation runs on the pinned 2.5.0 executable
- **THEN** the change SHALL be valid with no issues
- **AND** archiving it SHALL update the main spec with the requirement
- **WHEN** validation runs on the retained historical 1.16.1 carry-forward boundary executable
- **THEN** it SHALL also report no issues, proving the header is carried forward

#### Scenario: A commented-out draft is not an orphan

- **GIVEN** a delta spec carrying a requirement inside an HTML comment, plus an uncommented twin outside
  every delta section
- **WHEN** validation runs on the pinned 2.5.0 executable
- **THEN** the commented requirement SHALL NOT be reported
- **AND** the uncommented twin SHALL still be reported as a `WARNING`, so silence cannot pass for the
  wrong reason
- **WHEN** validation runs on the retained historical 1.16.1 carry-forward boundary executable
- **THEN** the commented draft SHALL also be masked, proving the masking is carried forward

### Requirement: Explore Skill References Fixture Proof

The pinned fixture matrix SHALL prove the OpenSpec 2.5 skill reference delivery: the default core profile installs seven skills (router + six core workflows, 19 reference files), a custom profile enabling all workflows delivers all eight workflow references with digests, the update plan reports missing references, and the 2.4.2 boundary lacks the new files.

#### Scenario: Project-scope init delivers the Explore references

- **GIVEN** an isolated HOME and the pinned OpenSpec 2.5.0 executable
- **WHEN** `openspec init <project> --tools claude --scope project` runs
- **THEN** `.agents/skills/openspec-explore/references/create-change.md` and
  `.agents/skills/openspec-explore/references/project-recovery.md` SHALL exist beside `SKILL.md`
- **AND** the installed `SKILL.md` frontmatter SHALL carry `metadata.references: "4855701395ca"`
- **AND** the reference files SHALL carry the conditional create-change and project-recovery
  instructions

#### Scenario: Eight workflow skills declare references on 2.5.0

- **GIVEN** the pinned OpenSpec 2.5.0 executable, an isolated HOME, and a custom profile enabling all workflows
- **WHEN** a project-scope init settles
- **THEN** apply, archive, bulk-archive, explore, propose, sync-specs, update-change, and verify-change SHALL each carry a `references/` directory and frontmatter digest
- **AND** continue-change, ff-change, new-change, onboard, and the router skill SHALL NOT declare new reference directories

#### Scenario: Default core installs seven skills on 2.5.0

- **GIVEN** the pinned OpenSpec 2.5.0 executable and an isolated HOME
- **WHEN** default `openspec init <project> --tools claude --scope project` settles
- **THEN** the installed skills SHALL be the router plus apply-change, archive-change, explore, propose, sync-specs, and update-change (seven skills, 19 reference files)
- **AND** bulk-archive-change and verify-change SHALL NOT be installed by the default core profile

#### Scenario: Missing Explore references are objective update-plan rows

- **GIVEN** a 2.5.0 project-scope install whose skill references directory was removed
- **WHEN** `openspec update --dry-run --json` runs
- **THEN** the plan SHALL carry `add` rows with `tool: "openspec"` for
  `.agents/skills/openspec-explore/references/create-change.md` and
  `.agents/skills/openspec-explore/references/project-recovery.md`
- **AND** the dry run SHALL leave the reference directory absent
- **WHEN** a real `openspec update` settles
- **THEN** both reference files SHALL be restored and the following dry-run plan SHALL be empty

#### Scenario: Global-scope Explore references use global plan rows

- **GIVEN** a 2.5.0 global-scope install whose skill references directory was removed
- **WHEN** `openspec update --dry-run --json` runs
- **THEN** `globalSkills.changes` SHALL carry `add` rows with `edit: "clean"` for
  `~/.agents/skills/openspec-explore/references/create-change.md` and
  `~/.agents/skills/openspec-explore/references/project-recovery.md`
- **AND** the project plan SHALL NOT synthesize project-relative rows for those files
- **WHEN** a fresh global-scope `openspec init <project> --tools claude` runs
- **THEN** both reference files SHALL exist under `$HOME/.agents/skills/openspec-explore/references/`

#### Scenario: The 2.4.2 boundary lacks the 2.5 Explore references

- **GIVEN** the retained OpenSpec 2.4.2 boundary executable and an isolated HOME
- **WHEN** `openspec init <project> --tools claude --scope project` runs
- **THEN** the eight 2.5 workflow reference directories SHALL be absent except Explore's prior two files
- **AND** the installed `SKILL.md` frontmatter SHALL NOT carry the 2.5 `references` digests
- **AND** this absence SHALL establish the new reference delivery as a 2.5 fact, not a 2.4.2 baseline

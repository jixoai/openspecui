<!--
Orthogonal intents (updated 2026-08-03 Asia/Shanghai):
1. Specify CLI discovery, execution, workflow mapping, error projection, config access, and Store fault tolerance.

Compromise: these six tightly coupled CLI-integration concerns remain in one capability spec because splitting them would break the established public capability identity during the OpenSpecUI 7 / OpenSpec CLI 1.7 adaptation.

Original request (2026-07-15): "CLI 1.6 兼容性门禁。"
Original request (2026-07-31): "开始发布6.1.0；目前这个版本先给它支持1.7.*，因为基本兼容。"
Owner clarification (2026-07-31): "6.* 本身就是适配 1.6.*；对于 1.7 只是兼容而已。"
Original request (2026-07-15): "sync、update 的完整交付链。"
Original request (2026-08-01): "openspec@v1.7.* 已经发布，我们开始 openspecui@v7.* 的适配计划。"
-->

# openspec-cli-integration Specification

## Purpose

Define how OpenSpecUI integrates with the OpenSpec CLI to execute OPSX workflows and stream command output across the active version line.

## Requirements

### Requirement: CLI Discovery and Version Enforcement

OpenSpecUI 25 SHALL classify stable OpenSpec CLI `>=2.5.0 <2.6.0` as supported, current, and recommended.
OpenSpec CLI `<2.5.0` (including the whole 1.x history and the 2.0-2.4 lines below this floor),
every prerelease, `>=2.6.0`, and an unparseable version SHALL be incompatible and blocked by default.
When an incompatible executable is available, the mismatch Dialog MAY expose `Skip version check`; that
action SHALL bypass only the current Web page runtime's admission gate and SHALL NOT change the detected
version, compatibility evidence, CLI payloads, downstream errors, or product support claim.

Scenario titles below are inherited scenario identity: an "Accept ..." title names that line's historical
admission era, while every scenario body states the OpenSpecUI 25 classification (retired and blocked).

#### Scenario: Accept the current 1.14 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.14.x executable that OpenSpecUI 14 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.14 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges `>=2.5.0 <2.6.0`

#### Scenario: Retire the v15 admission window

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.15.x executable that OpenSpecUI 15 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.15 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Retire the pre-2.3 majors

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 2.0.x, 2.1.x, or 2.2.x executable
- **WHEN** admission is evaluated
- **THEN** the line SHALL be blocked by default as below the admitted floor
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges `>=2.5.0 <2.6.0`

#### Scenario: Retire the v16 admission window

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.17.x executable that OpenSpecUI 17 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.17 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges `>=2.5.0 <2.6.0`

#### Scenario: Block unsupported version forms

- **GIVEN** OpenSpecUI 25 detects CLI 2.5.0-beta.1, the stable upper bound 2.6.0, or an unparseable version
- **WHEN** admission is evaluated
- **THEN** the mismatch Dialog SHALL block normal interactions
- **AND** the mismatch evidence SHALL name the accepted and recommended ranges

#### Scenario: Retire the v13 admission window

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.13.x executable that OpenSpecUI 13 admitted
- **WHEN** admission is evaluated
- **THEN** the retired line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Accept the current 1.13 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.13.x executable that OpenSpecUI 13 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.13 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges `>=2.5.0 <2.6.0`

#### Scenario: Retire the v12 admission window

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.12.x executable that OpenSpecUI 12 admitted
- **WHEN** admission is evaluated
- **THEN** the retired line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Accept the current 1.12 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.12.x executable that OpenSpecUI 12 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 1.12 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Retire the v11 admission window

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.10.x or 1.11.x executable that OpenSpecUI 11
  admitted
- **WHEN** admission is evaluated
- **THEN** the retired line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Accept the supported non-current 1.10 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.10.x executable that OpenSpecUI 11 admitted as its
  supported non-current line
- **WHEN** admission is evaluated
- **THEN** the retired 1.10 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Accept the current 1.11 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.11.x executable that OpenSpecUI 11 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 1.11 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Accept the supported non-current 1.8 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.8.x executable that OpenSpecUI 9 admitted as its
  supported non-current line
- **WHEN** admission is evaluated
- **THEN** the retired 1.8 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Accept the current 1.9 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.9.x executable that OpenSpecUI 9 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 1.9 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Accept the adapted 1.7 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 1.7.x executable that OpenSpecUI 7 admitted as its
  adapted line
- **WHEN** admission is evaluated
- **THEN** the retired 1.7 line SHALL remain blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges

#### Scenario: Block OpenSpec CLI 1.6

- **GIVEN** OpenSpecUI 25 detects an available OpenSpec CLI 1.6.x executable
- **WHEN** admission is evaluated
- **THEN** the mismatch Dialog SHALL block normal interactions
- **AND** SHALL identify the v25 accepted and recommended ranges

#### Scenario: Bypass only the current page runtime

- **GIVEN** an available incompatible executable is blocked
- **WHEN** the user explicitly selects `Skip version check`
- **THEN** the current Web page runtime MAY admit interactions at the user's risk
- **AND** compatibility evidence SHALL remain incompatible
- **AND** downstream protocol or execution failures SHALL remain visible
- **WHEN** the page runtime is reconstructed, refreshed, or reopened
- **THEN** the bypass SHALL be absent and the mismatch Dialog SHALL block again

#### Scenario: Never persist the bypass

- **WHEN** a version bypass is active
- **THEN** browser storage, Workspace state, project configuration, Server state, and exported snapshots SHALL NOT
  contain it

#### Scenario: Bypass does not admit a version-specific capability or inventory

- **GIVEN** an unsupported, prerelease, or unparseable CLI has a page-local version bypass
- **WHEN** OpenSpecUI derives CLI capabilities or an Agent delivery inventory
- **THEN** it SHALL retain the incompatible classification
- **AND** it SHALL NOT select line-specific capability facts or a fallback inventory
- **AND** downstream execution SHALL fail through its typed availability boundary rather than a simulated
  supported CLI

#### Scenario: Retire the v23 admission window

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 2.3.x executable that OpenSpecUI 23 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 2.3 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges `>=2.5.0 <2.6.0`

#### Scenario: Accept the current 2.4 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 2.4.x executable that OpenSpecUI 24 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 2.4 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v25 accepted and recommended ranges `>=2.5.0 <2.6.0`

#### Scenario: Accept the current 2.5 line

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 2.5.0 executable
- **WHEN** admission is evaluated
- **THEN** the version SHALL be classified as current and recommended
- **AND** the window floor 2.5.0 and every stable 2.5 patch SHALL be admitted

#### Scenario: Block the next series preemptively

- **GIVEN** OpenSpecUI 25 detects a stable OpenSpec CLI 2.6.0 executable
- **WHEN** admission is evaluated
- **THEN** the version SHALL be classified as unsupported
- **AND** 2.6 SHALL NOT be described as admitted or pre-claimed

### Requirement: Safe CLI Execution

OpenSpecUI SHALL execute CLI commands without shell injection risk and with a clean environment.

#### Scenario: Execute commands without shell

- **GIVEN** a CLI command is invoked
- **WHEN** OpenSpecUI executes the command
- **THEN** the system SHALL use `shell: false`
- **AND** pass arguments as an array

#### Scenario: Remove pnpm environment noise

- **GIVEN** OpenSpecUI runs inside a pnpm workspace
- **WHEN** it executes CLI commands
- **THEN** the system SHALL remove pnpm-specific `npm_config_*` and `npm_package_*` variables
- **AND** avoid command pollution

### Requirement: Streaming CLI Output

OpenSpecUI SHALL provide real-time CLI output to the UI terminal panel.

#### Scenario: Stream stdout and stderr

- **GIVEN** a long-running CLI command executes
- **WHEN** output is produced
- **THEN** the system SHALL stream stdout and stderr events to the UI
- **AND** include a final exit event

#### Scenario: Show executed command

- **GIVEN** a CLI stream starts
- **WHEN** output begins
- **THEN** the UI SHALL display the full command line

### Requirement: OPSX Command Mapping

OpenSpecUI SHALL map workflow actions, schema resolution, and project setup to official OpenSpec 1.12
commands with exact selected-Root or Launch Project ownership. It SHALL derive command availability from the
admitted running CLI's capabilities before invocation, rather than exposing a capability-gated command (batch
status, requirement diff, validation findings) to a session without that capability.

#### Scenario: Execute OPSX status

- **GIVEN** a status refresh is requested
- **WHEN** the UI calls the CLI
- **THEN** the system SHALL execute `openspec status --json`

#### Scenario: Execute OPSX instructions

- **GIVEN** an artifact is selected
- **WHEN** the UI requests instructions
- **THEN** the system SHALL execute `openspec instructions <artifact> --json`

#### Scenario: Execute OPSX apply instructions

- **GIVEN** apply guidance is requested for a change
- **WHEN** the UI requests apply instructions
- **THEN** the system SHALL execute `openspec instructions apply --json`
- **AND** normalize CLI-provided `contextFiles` into artifact-id to file-path-array mappings

#### Scenario: Invoke update from a change action

- **GIVEN** a user selects Update for an existing change
- **WHEN** command invocation mode is active
- **THEN** the system SHALL produce `/opsx:update <change-id>`
- **AND** preserve `update` as the workflow action passed through the public hook contract

#### Scenario: Invoke sync from a change action

- **GIVEN** a user selects Sync for an existing change
- **WHEN** command invocation mode is active
- **THEN** the system SHALL produce `/opsx:sync <change-id>`
- **AND** preserve `sync` as the workflow action passed through the public hook contract

#### Scenario: Request Apply Instructions with runtime inputs

- **GIVEN** an active Change and current selected Root
- **WHEN** Apply guidance is requested
- **THEN** OpenSpecUI SHALL execute `openspec instructions apply --change <id> --json` with the current Root selector
- **AND** preserve CLI-provided `context`, `operationGuidance`, `contextFiles`, and Root evidence as typed facts

#### Scenario: Request Archive Instructions

- **GIVEN** an active Change and current selected Root
- **WHEN** Archive guidance is requested
- **THEN** OpenSpecUI SHALL execute `openspec instructions archive --change <id> --json` with the current Root selector
- **AND** preserve CLI-provided `context`, `operationGuidance`, Root evidence
- **AND** SHALL NOT derive Archive input from Status or artifact rules

#### Scenario: Resolve schemas through the selected 1.9 Root

- **GIVEN** an admitted OpenSpec CLI 1.12.x session has selected Root `store-a`
- **WHEN** Config requests its schema catalog
- **THEN** the system SHALL execute `openspec schemas --json --store store-a`
- **AND** preserve either its successful catalog or its selected-Root failure envelope as the selected Root's CLI fact

#### Scenario: Resolve schemas without a 1.9-only selector on 1.8

- **GIVEN** an admitted OpenSpec CLI session on the supported line
- **WHEN** Config requests its schema catalog with a selected Root
- **THEN** the system SHALL resolve through the selected-Root selector on the admitted line
- **AND** the retired 1.8 selector restriction SHALL NOT downgrade any admitted session to a selectorless query

#### Scenario: Restrict archived validation to OpenSpec 1.9

- **GIVEN** an admitted OpenSpec CLI 1.12.x session
- **WHEN** Change Evidence requests archived validation
- **THEN** the system SHALL execute `openspec validate --archived --json`
- **AND** the retired 1.8 unavailability branch SHALL NOT downgrade any admitted session

#### Scenario: Initialize only the Launch Project

- **GIVEN** the Launch Project has no local OpenSpec initialization
- **WHEN** the user explicitly confirms Initialize Project
- **THEN** OpenSpecUI SHALL execute `openspec init <launch-project> --tools=none`
- **AND** SHALL NOT target an external Active Root or Store
- **AND** SHALL NOT select, install, migrate, or clean Agent artifacts
- **AND** SHALL stream command and final settlement evidence

### Requirement: CLI Error Handling

OpenSpecUI SHALL surface CLI errors without losing last known UI state.

#### Scenario: Command failure

- **GIVEN** a CLI command exits with non-zero status
- **WHEN** OpenSpecUI receives the failure
- **THEN** the UI SHALL display an error message
- **AND** retain previous successful data

### Requirement: CLI-backed Config Data Queries

OpenSpecUI SHALL retrieve configuration-related data from the OpenSpec CLI using only commands available to the
admitted CLI version.

#### Scenario: Query schema list

- **GIVEN** the Config view needs schema listings for an admitted OpenSpec CLI selected Root on either
  supported line
- **WHEN** the UI requests schema data
- **THEN** the system SHALL execute `openspec schemas --json` with that selected Root selector
- **AND** the retired selectorless 1.8 branch SHALL NOT be used for any admitted session

#### Scenario: Query schema details

- **GIVEN** the Config view needs schema details
- **WHEN** the UI requests a schema definition
- **THEN** the system SHALL execute `openspec schema which --json`
- **AND** read the schema.yaml file from the resolved path

#### Scenario: Query template mappings

- **GIVEN** the Config view needs template paths
- **WHEN** the UI requests template mapping data
- **THEN** the system SHALL execute `openspec templates --json`

#### Scenario: Create a schema via CLI

- **GIVEN** the user adds a schema
- **WHEN** the UI requests schema creation
- **THEN** the system SHALL execute `openspec schema init <name>`

#### Scenario: Fork a schema via CLI

- **GIVEN** the user adds a schema based on an existing one
- **WHEN** the UI requests schema creation
- **THEN** the system SHALL execute `openspec schema fork <source> <name>`

### Requirement: Beta Feature Fault Tolerance

For beta-gated features (e.g., Stores), OpenSpecUI SHALL NOT rely on the stable version gate for availability. Instead it SHALL tolerate CLI absence or incompatibility at runtime so the UI never crashes, classifying failures into two kinds and reacting accordingly.

> **Rationale (manager directive, verbatim intent):**
> 对于 beta 功能，openspecui 不负责兼容性。但这也意味着所有功能在后台需要有较强的容错能力（没有这个功能也要能捕捉到错误），然后前端显示这个错误。这个错误一般是两种：
>
> 1. **数据不兼容** — 当前的 openspecui 不支持/不兼容 openspec-cli 提供的数据。通过 zod 对 CLI 输出做**宽松验证**，所以除非 openspec-cli 破坏性更新提供了不兼容的数据结构，我们才会异常。
> 2. **指令用法变了** — openspec-cli 直接修改了指令的用法，这属于 openspec 上了比较大的破坏性更新。
>
> 不论哪种情况，前端都不能因此崩溃。要么客观显示错误，并提供错误的**版本来源信息**（版本信息非常重要）。像 Store 这种 beta 功能是很弱的入口——低版本没有、当前版本不稳定：遇到异常一就直接客观显示版本信息即可；遇到异常二就直接隐藏入口。

#### Scenario: Lenient parsing of beta CLI output

- **GIVEN** a beta feature reads OpenSpec CLI JSON output
- **WHEN** the CLI returns extra or slightly reshaped fields
- **THEN** the system SHALL parse with a lenient (passthrough, optional-field) schema
- **AND** SHALL NOT treat additive CLI changes as an error

#### Scenario: Classify data-incompatible failures with version source

- **GIVEN** a beta feature's CLI command exits 0 but returns a structurally incompatible payload
- **WHEN** lenient parsing still fails
- **THEN** the system SHALL classify the failure as data-incompatible
- **AND** the surfaced error SHALL include the originating OpenSpec CLI version

#### Scenario: Classify command-change failures

- **GIVEN** a beta feature's CLI command is missing or its usage has changed (non-zero exit)
- **WHEN** the command cannot be used as expected
- **THEN** the system SHALL classify the failure as command-unavailable

#### Scenario: Never crash the frontend on beta failures

- **GIVEN** a beta feature encounters either failure kind
- **WHEN** the frontend renders
- **THEN** the UI SHALL NOT crash
- **AND** SHALL either display an objective error with version source (data-incompatible) or hide the entry (command-unavailable)

### Requirement: Stores CLI Query Mapping

OpenSpecUI SHALL retrieve registered-store discovery data from the OpenSpec CLI via the beta fault-tolerance model, without parsing the machine-local registry file directly.

#### Scenario: Query registered store list

- **GIVEN** the Stores panel needs the registered store list and the CLI supports it
- **WHEN** the UI requests store discovery data
- **THEN** the system SHALL execute `openspec store list --json`
- **AND** parse the `stores` array of `{id, root}` entries leniently

#### Scenario: Query store health

- **GIVEN** the Stores panel needs health diagnostics for a store
- **WHEN** the UI requests store health
- **THEN** the system SHALL execute `openspec store doctor --json` (optionally with a store id)
- **AND** surface `openspec_root.healthy`, `metadata`, and `git` facts per store when present

### Requirement: OpenSpec 1.7 Workflow Contract

OpenSpecUI SHALL preserve the complete observable OpenSpec 1.7 Status and operation-instruction contracts without
re-parsing OpenSpec files to invent missing facts.

#### Scenario: Preserve skipped artifacts

- **GIVEN** Status reports an artifact with `status: skipped` and `requires`
- **WHEN** workflow state is projected
- **THEN** the artifact SHALL satisfy downstream dependencies
- **AND** SHALL NOT be presented as done, ready, blocked, missing, or a physical output file

#### Scenario: Keep operation guidance separate

- **GIVEN** project configuration contains artifact rules and operation guidance
- **WHEN** Apply or Archive Instructions are projected
- **THEN** `operationGuidance` SHALL remain operation input
- **AND** artifact `rules` SHALL remain artifact-creation input
- **AND** neither SHALL be synthesized from the other

### Requirement: Schema Resolution JSON Sum Type

OpenSpecUI SHALL decode `openspec schemas --json` as either a successful schema array or a selected-Root failure
envelope containing `schemas`, `root: null`, and diagnostic `status`. The selected-Root call SHALL be made
through the product's current Root selector using the admitted CLI's store-aware root semantics. The failure
envelope SHALL remain objective CLI evidence and SHALL NOT be rendered as a successful empty schema catalog.

#### Scenario: Preserve successful schema discovery

- **GIVEN** `openspec schemas --json` returns a schema array
- **WHEN** Config loads its schema inventory
- **THEN** OpenSpecUI SHALL preserve schema name, source, description, and artifacts

#### Scenario: Preserve schema resolution failure

- **GIVEN** a selected Root causes `openspec schemas --json --store <selected-store>` to return
  `{ schemas: [], root: null, status }`
- **WHEN** Config receives the result
- **THEN** it SHALL preserve the diagnostic and absent Root as failure evidence
- **AND** it SHALL NOT claim that the selected Root has no schemas

### Requirement: Archived Validation Evidence

OpenSpecUI SHALL support `validate --archived --json` as a typed CLI validation result for admitted OpenSpec
CLI 1.12 sessions. It SHALL preserve archive identifiers, validation issues, totals, root, and exit/failure
evidence without writing, repairing, or archiving project files. Strict-mode escalation of warnings, including
the Purpose-placeholder warning class, SHALL remain CLI-owned.

#### Scenario: Render an archived validation failure

- **GIVEN** the admitted OpenSpec CLI reports incomplete archived tasks through `validate --archived --json`
- **WHEN** OpenSpecUI projects the result
- **THEN** the validation failure SHALL remain visible with its CLI diagnostics
- **AND** OpenSpecUI SHALL NOT mark the archive valid or perform repair automatically

### Requirement: CLI-Owned Capability Retirement

OpenSpecUI SHALL preserve the result of upstream archive capability retirement, scenario-loss checks, and duplicate
requirement rejection as CLI evidence. It SHALL NOT reproduce archive merge or capability deletion logic locally.

#### Scenario: Archive retirement is blocked upstream

- **GIVEN** an archive operation reports a retirement, scenario-loss, or duplicate-requirement diagnostic
- **WHEN** OpenSpecUI renders Archive evidence
- **THEN** it SHALL retain the command outcome and diagnostic provenance
- **AND** SHALL NOT represent the operation as successful or mutate the capability itself

### Requirement: Batch Status Envelope Contract

OpenSpecUI SHALL provide a typed `status --all --json` contract for admitted OpenSpec CLI 1.12 sessions. The
batch envelope SHALL be decoded as a sum type whose healthy entries are the single-change status payload,
whose failure entries are `{ changeName, status: [diagnostic] }` records preserved in place, whose empty set
MAY carry a `message` key, and whose root-selection failure is the `{ changes: [], root: null }` null shape
with its diagnostic `status` array preserved through the shared JSON failure contract. Healthy entries carry
the single-change status payload fields without a per-entry root; the envelope-level `root` is the batch's
root fact.
Decoding SHALL NOT consult the process exit code, because a partial failure exits 1 while stdout remains one
complete valid JSON document. OpenSpecUI SHALL NOT pass `--all` on sessions not admitted to the batch-status
capability, including page-level bypasses of retired lines.

#### Scenario: Decode a partial-failure batch

- **GIVEN** `status --all --json` exits 1 with one change-level load failure
- **WHEN** the envelope is decoded
- **THEN** every healthy entry SHALL parse as a single-change status payload
- **AND** the failed change SHALL surface its diagnostics as per-change evidence
- **AND** the transport SHALL NOT be classified as a CLI transport failure

#### Scenario: Capability-gate the batch invocation

- **GIVEN** a session whose CLI does not carry the batch-status capability, such as a bypassed stable 1.10.x
  executable
- **WHEN** the status list is loaded
- **THEN** OpenSpecUI SHALL use the per-change `status --change` transport
- **AND** SHALL NOT pass `--all` to any argv

### Requirement: Requirement Diff Evidence Contract

OpenSpecUI SHALL provide a typed `show <change> --json --diff` contract for admitted OpenSpec CLI 1.12
sessions. The contract SHALL accept the optional `diff` and `warning` fields on `MODIFIED` deltas only and
SHALL preserve their exact upstream strings. OpenSpecUI SHALL NOT recompute requirement diffs locally, SHALL
NOT relax the strict local delta schema to absorb these fields, and SHALL NOT pass `--diff` on sessions not
admitted to the requirement-diff capability.

#### Scenario: Carry MODIFIED-only diff fields

- **GIVEN** a change contains one MODIFIED delta with a textual change
- **WHEN** `show <change> --json --diff` is decoded
- **THEN** that delta SHALL carry the unified `diff` body
- **AND** ADDED, REMOVED, and RENAMED deltas SHALL remain unchanged in shape

#### Scenario: Preserve upstream warnings verbatim

- **GIVEN** a MODIFIED requirement header differs from the main spec only in case or spacing
- **WHEN** the diff payload is decoded
- **THEN** the delta SHALL carry the upstream warning text unchanged
- **AND** the UI SHALL NOT replace it with a locally authored message

### Requirement: Initialization Language Pass-Through

OpenSpecUI's CLI execution layer SHALL pass an optional language option through to `openspec init` as
`--language <value>` for admitted OpenSpec CLI sessions. The persisted result SHALL be surfaced as the
existing Active Root `context` field evidence; OpenSpecUI SHALL NOT expose a language input in the Initialize
Project Alert, whose mutation SHALL remain exactly `openspec init <launch-project> --tools=none`.

#### Scenario: Pass-through without a new UI surface

- **GIVEN** a caller supplies a language option to the CLI execution layer
- **WHEN** `openspec init` runs
- **THEN** the argv SHALL contain `--language <value>`
- **AND** the Initialize Project Alert UI SHALL NOT gain a language input

### Requirement: JSON Stream Discipline for Admitted CLIs

Typed JSON invocations against admitted OpenSpec CLI 1.12 sessions SHALL keep stdout as a single JSON
document: the first-run telemetry notice and completions tip print to stderr and are deferred on JSON runs.
OpenSpecUI SHALL NOT relax the eager-JSON early-termination condition that requires an empty stderr, and
SHALL NOT treat the deferred notice/tip stderr lines of non-JSON runs as command diagnostics.

#### Scenario: JSON runs observe stream purity

- **GIVEN** the pinned 1.12.0 executable answers a `--json` command
- **WHEN** stdout and stderr are captured
- **THEN** stdout SHALL parse as exactly one JSON document

### Requirement: Validation Findings Report Contract

OpenSpecUI SHALL provide a typed `validate --report findings --json` contract for admitted OpenSpec CLI 1.12
sessions, invoked only with an explicit bulk scope (`--all`, `--changes`, `--specs`, or `--archived`), never
combined with an item name, and never combining archived and active scopes. The document SHALL decode as a
`report` block (`kind: 'validation-findings'`, `version`, `scope`, `returnedItems`, `totalItems`) plus
`itemFindings` carrying only items with at least one issue, `summary`, and `root`, where `summary` and `root`
are the full-run values. Decoding SHALL NOT consult the process exit code. A findings document is filtered
evidence and SHALL NOT replace the full validate report as the validation truth source. Invalid report
requests SHALL surface through the shared diagnostic-failure envelope with code
`invalid_validation_report_request` and their `fix` string preserved. OpenSpecUI SHALL NOT pass `--report`
argv on sessions not admitted to the findings capability.

#### Scenario: Decode a populated findings document

- **GIVEN** the pinned 1.12.0 executable answers `validate --all --report findings --json` with one item
  carrying informational findings only
- **WHEN** the document is decoded
- **THEN** `report.returnedItems` SHALL be less than or equal to `report.totalItems`
- **AND** every `itemFindings` entry SHALL carry at least one issue
- **AND** the process exit code SHALL remain the full-run rule

#### Scenario: Decode an empty-scope findings document

- **GIVEN** the pinned 1.12.0 executable answers `validate --specs --report findings --json` on a project
  with zero specs
- **WHEN** the document is decoded
- **THEN** it SHALL decode as a normal success document with `returnedItems: 0` and `totalItems: 0`
- **AND** SHALL NOT be classified as a failure sum type

#### Scenario: Surface a findings request error

- **GIVEN** `--report findings` is requested without a bulk scope, with an item name, with an unknown value,
  or combining archived and active scopes
- **WHEN** the CLI answers
- **THEN** the shared diagnostic-failure envelope SHALL decode with code `invalid_validation_report_request`
- **AND** the `fix` string SHALL be preserved verbatim
- **AND** the request SHALL NOT be retried with a mutated scope

#### Scenario: Capability-gate the findings invocation

- **GIVEN** a session whose CLI does not carry the findings capability, such as a pinned or bypassed stable
  1.11.x executable
- **WHEN** validation evidence is loaded
- **THEN** OpenSpecUI SHALL NOT pass `--report` to any argv

### Requirement: Merge-Conflict Informational Findings Discipline

OpenSpecUI SHALL present CLI-reported informational validation findings as a first-class informational class,
distinct from warnings and errors. Merge-conflict advisory findings (`Archive would refuse this delta: ...`
and `Could not check archive merge conflicts: ...`) SHALL remain visible with their exact CLI text without
changing validity, progress, or exit-status evidence. OpenSpecUI SHALL NOT recompute, deduplicate beyond the
CLI's own already-reported filter, or suppress informational findings locally, and validity arithmetic plus
strict-mode escalation SHALL remain CLI-owned.

#### Scenario: Informational findings stay informational

- **GIVEN** a validated change is `valid: true` while carrying an `INFO` merge-conflict finding
- **WHEN** the validation evidence is projected
- **THEN** the finding SHALL render as an informational item with CLI provenance
- **AND** the change's validity and the validation totals SHALL remain unchanged

#### Scenario: No local merge re-derivation

- **GIVEN** a delta MODIFIED against a spec that fails structural validation
- **WHEN** the CLI reports the structural error and suppresses its merge-conflict counterpart for the same
  path
- **THEN** OpenSpecUI SHALL render exactly the CLI-reported findings
- **AND** SHALL NOT locally run or simulate an archive merge to add or remove findings

### Requirement: Apply Readiness Guidance Contract

OpenSpecUI 13 SHALL decode the OpenSpec 1.13 Apply Instructions optional `missingPrerequisites` and `warnings`
members as typed contract facts. `missingPrerequisites` SHALL be preserved as the CLI-owned build-order
closure of incomplete artifacts and MAY be non-empty while `state` is `ready` (conditional artifacts apply
does not gate on); it SHALL NOT redefine the apply state, the actionable `tasks` list, or CLI progress
denominators. `warnings` SHALL be preserved verbatim as CLI-owned advisory evidence and SHALL only be
projected from a parsed payload; OpenSpecUI SHALL NOT synthesize, deduplicate, or reword a warning.

#### Scenario: Blocked change preserves the prerequisite chain

- **GIVEN** Apply Instructions on an admitted 1.13 CLI report `state: blocked` with
  `missingArtifacts: [tasks]` and `missingPrerequisites: [proposal, specs, design, tasks]`
- **WHEN** the payload crosses the typed contract
- **THEN** both arrays SHALL be preserved with CLI provenance
- **AND** the blocked state and first-hop `missingArtifacts` SHALL remain the gating facts

#### Scenario: Ready change may carry unread prerequisites

- **GIVEN** Apply Instructions report `state: ready` with `missingPrerequisites: [specs, design]`
- **WHEN** the payload is projected
- **THEN** the ready state SHALL remain unchanged
- **AND** the unread chain SHALL remain available as evidence
- **AND** it SHALL NOT relabel the change as blocked or planning-incomplete

#### Scenario: No-delta-specs warning is preserved verbatim

- **GIVEN** Apply Instructions report `warnings` containing the upstream no-delta-specs advisory
- **WHEN** the payload is projected
- **THEN** the warning text SHALL be preserved exactly as the CLI provided it
- **AND** OpenSpecUI SHALL NOT fabricate a warning when the field is absent

#### Scenario: Absent fields on older-shape payloads

- **GIVEN** an Apply Instructions payload omits `missingPrerequisites` or `warnings` (empty upstream values)
- **WHEN** the payload crosses the typed contract
- **THEN** parsing SHALL succeed with both facts absent
- **AND** no default empty-array presentation SHALL be invented as CLI evidence

#### Scenario: Remedies text is not pattern-matched

- **GIVEN** an admitted 1.13 CLI apply instruction prose names `openspec instructions <artifact>` remedies
  instead of the `openspec-continue-change` skill
- **WHEN** OpenSpecUI captures instruction prose in an evidence surface
- **THEN** it SHALL treat the text as opaque CLI evidence
- **AND** SHALL NOT pattern-match the retired 1.12 skill reference

### Requirement: Change List Nested Directory Contract

OpenSpecUI SHALL decode the OpenSpec 1.13.1 `list --json` change-list additions as typed facts: each entry
MAY carry `nested: string[]` naming change directories wrapped by a namespace folder, and the document MAY
carry a top-level `warnings` array whose entries carry `code`, `name`, `nested`, and `message`. Both
members SHALL be absent when empty (never `null`, never synthesized empty arrays). An entry carrying
`nested` SHALL NOT be treated as an actionable change: its `status` and task counts are meaningless, and
OpenSpecUI SHALL NOT offer change-detail navigation, task summaries, or workflow actions for it. The
`nested_change_directory` warning message SHALL be preserved verbatim as upstream evidence.

#### Scenario: Decode a namespaced directory entry

- **GIVEN** `list --json` returns an entry `{name: "area", completedTasks: 0, totalTasks: 0, lastModified:
"...", status: "no-tasks", nested: ["area/alpha", "area/beta"]}` and a top-level warning with
  `code: "nested_change_directory"`
- **WHEN** the change list is decoded
- **THEN** the entry and warning SHALL decode as typed facts with the exact `nested` names
- **AND** the warning `message` SHALL be preserved verbatim

#### Scenario: Absent-when-empty members stay absent

- **GIVEN** `list --json` returns a document from a repository without namespace folders
- **WHEN** the change list is decoded
- **THEN** no entry SHALL carry `nested` and the document SHALL carry no `warnings` member
- **AND** OpenSpecUI SHALL NOT synthesize empty arrays or null placeholders for either member

#### Scenario: A namespaced entry is never an actionable change

- **GIVEN** a decoded entry carries `nested`
- **WHEN** any surface or service consumes the change list
- **THEN** the entry SHALL NOT become an actionable change row, CLI task summary, Kanban input, search
  change document, Store content change entry, or change-detail navigation target
- **AND** the namespaced directories SHALL be left untouched (no read, write, or repair attempt beyond
  presenting the warning)

### Requirement: Task Line Reading Parity

OpenSpecUI's local task-line reading (`trackedTaskProgress`, `documentChecklistSummary`,
`applyInstructionProgress` divergence input, and the task-toggle file write-back) SHALL mirror the admitted
OpenSpec CLI's task-line semantics for the 1.13 line: a task line is a list item under any CommonMark
marker (`-`, `*`, `+`) or an ordered marker (`1.`, `1)` up to nine digits), with optional leading
indentation, whose checkbox holds at most one non-whitespace token — or is whitespace-only — and whose
closing bracket is not followed by `(` or `[` (Markdown link continuation). A line parses as done only when
its marker lowercases to `x`; every other marker (including `~`, digits, or an empty box) reads as
not-done. Reading SHALL tolerate CRLF line endings and empty descriptions. The parity is a reading
alignment only: CLI-owned progress fields remain the authoritative implementation progress, and local
reading SHALL NOT redefine the CLI progress denominator or phase.

#### Scenario: Widened markers count as tasks

- **GIVEN** a tasks document containing `+ [ ] alpha`, `1. [ ] beta`, `1) [x] gamma`, and an indented
  `  - [~] delta`
- **WHEN** local task reading runs
- **THEN** all four lines SHALL count as tasks
- **AND** only `gamma` SHALL count as done
- **AND** the counts SHALL equal what the admitted CLI reports for the same document

#### Scenario: Link bullets and reference links stay out of the counts

- **GIVEN** a tasks document containing `- [Some doc](./doc.md)` and `- [1](./one)`
- **WHEN** local task reading runs
- **THEN** neither line SHALL count as a task
- **AND** a whitespace-only box followed by a link (`- [ ](...)` or `- [ ][...]`) SHALL still count as an
  unfinished task

#### Scenario: CRLF and empty descriptions keep parsing

- **GIVEN** a tasks document with CRLF line endings and a line ending at its checkbox
- **WHEN** local task reading runs
- **THEN** every task line SHALL parse
- **AND** descriptions SHALL be trimmed rather than required

#### Scenario: Toggle write-back covers the widened forms

- **GIVEN** a tasks document line `+ [~] alpha`
- **WHEN** the user toggles that task to done
- **THEN** the write-back SHALL produce `+ [x] alpha` preserving marker, indentation, and description
  bytes
- **AND** toggling a done line back SHALL write the canonical `[ ]` marker

#### Scenario: Parity does not redefine CLI progress authority

- **GIVEN** a change whose CLI list summary and local tracked reading now agree under parity semantics
- **WHEN** Change List, Dashboard, or Kanban renders
- **THEN** CLI-owned progress evidence SHALL remain the authoritative implementation progress
- **AND** the divergence badge SHALL NOT fire when the CLI apply tasks and the local tracked projection
  describe the same widened-syntax document

### Requirement: Apply Task Tracking Evidence Contract

OpenSpecUI SHALL decode the OpenSpec 1.13.2 `instructions apply --json` task-tracking members as typed
facts: `taskTrackingConfigured` (boolean, `true` when the schema sets a non-null `apply.tracks` even if
no file matches) and `unavailableTrackingFiles` (array of `{path, reason}` for every matched tracking
file that could not be read). Because the admission window `>=1.13.0 <1.14.0` also admits 1.13.0/1.13.1
executables that never emit `taskTrackingConfigured`, the decode schemas SHALL treat both members as
optional with absent-when-upstream-absent semantics: absence of `taskTrackingConfigured` SHALL mean
"unknown (pre-1.13.2 CLI)" and SHALL NEVER be synthesized as `false`; `unavailableTrackingFiles` SHALL
be absent when every matched file is readable (never `null`, never an empty synthesized array). Both
members SHALL project verbatim through the Apply instructions projection chain as evidence and SHALL
NOT gate apply state, CLI progress authority, or any action unlock.

#### Scenario: Decode and project tracking evidence from a 1.13.2 payload

- **GIVEN** an `instructions apply --json` success payload carrying
  `taskTrackingConfigured: true` and `unavailableTrackingFiles: [{path: "/abs/tasks.md", reason: "EACCES: permission denied"}]`
- **WHEN** the payload is decoded through the CLI contract schema and projected through the Apply
  instructions schema
- **THEN** both members SHALL be retained as typed facts with the path and reason verbatim
- **AND** the projected `state` and `applyInstructionProgress` SHALL be exactly what the payload's own
  `state` and `progress` imply (no local gating from the new members)

#### Scenario: Absent members on pre-1.13.2 payloads stay absent

- **GIVEN** an `instructions apply --json` payload produced by a 1.13.0/1.13.1 executable (neither
  member present)
- **WHEN** the payload is decoded and projected
- **THEN** the projection SHALL carry neither member
- **AND** SHALL NOT synthesize `taskTrackingConfigured: false` or an empty `unavailableTrackingFiles`
  array

#### Scenario: Glob-tracked task aggregation is the CLI's count

- **GIVEN** a change whose schema sets `apply.tracks` to a glob matching more than one concrete file
- **WHEN** the 1.13.2 CLI apply instructions are read
- **THEN** `tasks` and `progress` SHALL reflect every readable matched file as the CLI aggregated them
- **AND** the local tracked-task divergence projection SHALL compare against that aggregated truth
  without redefining the CLI denominators (2026-08-18 law)

#### Scenario: Tracking configured with zero matched files stays configured

- **GIVEN** a 1.13.2 payload whose schema sets a non-null `apply.tracks` that matches zero concrete
  files
- **WHEN** the payload is decoded
- **THEN** `taskTrackingConfigured` SHALL be `true` with empty `tasks`
- **AND** the projection SHALL NOT recode the fact as no-tracking (`false`) or as missing evidence

#### Scenario: Unreadable tracking evidence keeps all_done unreachable

- **GIVEN** a 1.13.2 payload whose `apply.tracks` matches one unreadable and one readable file, the
  readable file holding only complete tasks, and whose CLI-resolved `state` is `ready` (the upstream
  state chain excludes `all_done` while any matched file is unreadable)
- **WHEN** the payload is decoded and projected
- **THEN** the projected `state` SHALL be the payload's `ready` verbatim (not rewritten, not
  `all_done`) and `unavailableTrackingFiles` SHALL name the unreadable path with its reason

### Requirement: Agent Registry Kilo Command Path Rotation

The Agent delivery registry snapshot for the admitted series SHALL carry Kilo Code's command delivery path as
`.kilo/command/opsx-{workflow}.md` with `.kilocode/workflows/opsx-{workflow}.md` preserved as legacy path
evidence, and the skills directory SHALL remain `.kilocode`. The registry's raw cleanup patterns SHALL cover
exactly the two legacy generations of the old folder (`.kilocode/workflows/opsx-*.md`,
`.kilocode/workflows/openspec-*.md`) and SHALL NOT mark the live `.kilo/command/` folder as cleanup-owned.

#### Scenario: Registry projects the rotated path

- **WHEN** the Agent registry inventory is selected for an admitted 1.13.x CLI
- **THEN** the Kilo Code command artifact SHALL carry pathTemplate `.kilo/command/opsx-{workflow}.md`
  with plain-markdown content and `legacyPathTemplates` containing
  `.kilocode/workflows/opsx-{workflow}.md`
- **AND** the registry's raw cleanup patterns SHALL list exactly the two legacy generations of the old
  folder (`.kilocode/workflows/opsx-*.md`, `.kilocode/workflows/openspec-*.md`) — distinct from the
  runtime cleanup projection: the legacy `opsx-*` generation is ambiguity-skipped as a pattern and
  retired through `legacyCommandWorkflows` per-artifact, while the `openspec-*` wildcard enumerates
  matches as evidence per the registry's inherited wildcard-projection convention (upstream's own
  cleanup is an exact allowlist; a user file matching the wildcard is still collected as evidence —
  a documented projection divergence, and OpenSpecUI executes no deletion itself), and `.kilo/command/`
  never appears in any cleanup pattern or runtime result

#### Scenario: Pinned executable generates the new path

- **GIVEN** the pinned positive-line fixture executable initializing the `kilocode` tool in a fixture repository
- **WHEN** command generation runs
- **THEN** files SHALL be generated under `.kilo/command/opsx-<id>.md`

### Requirement: Artifact Glob Recognition Parity

The local `isGlobPattern` mirror SHALL recognize the same glob syntax the pinned CLI's artifact-graph
recognizes: the original wildcard characters (`*`, `?`, `[`), brace expansions containing `,` or `..`,
and extglob groups, after POSIX separator normalization. The mirror exists solely to keep
dependency-watch granularity aligned (directory-tree watch for glob outputs, single-file watch for
literal outputs); it SHALL NOT fork the upstream semantics. This parity is a watcher-granularity fact
only: the tracked-task file matcher (`opsxPathMatchesPattern`) stays wildcard-class, and OpenSpecUI
SHALL document brace/extglob task tracking as a boundary rather than a silent divergence.

#### Scenario: Brace and extglob outputs are watched as globs

- **GIVEN** a schema artifact output path `docs/{api,cli}.md` or `!(a|b).md`
- **WHEN** artifact output dependencies are touched for reactive watching
- **THEN** the path SHALL be recognized as a glob pattern and watched at its directory granularity
- **AND** literal paths without wildcard, brace-expansion, or extglob syntax SHALL keep single-file
  watching

### Requirement: Version Report Command Contract

OpenSpecUI 14 SHALL decode `openspec version --json` as a typed CLI contract: a `schemaVersion: 1` envelope
carrying the installed `version` and `install` facts (location, packageManager, scope), with the `update`
member conditionally present only under `--check`. The executor SHALL NOT run the registry probe unless an
explicit consumer requests it, and no UI surface is obligated by this contract.

#### Scenario: Decode the no-check envelope

- **GIVEN** `openspec version --json` runs without `--check` on an admitted 1.14 CLI
- **WHEN** the output crosses the typed contract
- **THEN** `schemaVersion`, `version`, and `install` SHALL be preserved as typed facts
- **AND** no `update` member SHALL be synthesized

#### Scenario: Update metadata stays optional and probe-gated

- **GIVEN** a consumer has not requested an update check
- **WHEN** the version contract is invoked
- **THEN** no network probe SHALL be issued by OpenSpecUI
- **AND** a payload carrying `update` SHALL parse with the member preserved verbatim

### Requirement: Change List Inventory Contract

The CLI change-list contract SHALL carry the OpenSpec 1.14 per-entry optional `archived` member (present
only under `--archived`/`--all`). The 1.13.1 `nested` and top-level `warnings` members stay covered by the
existing Change List Nested Directory contract; this line only migrates their fixtures. OpenSpecUI's Archive
list SHALL keep its reactive-filesystem projection owner; the CLI members are typed evidence, not a mandated
data-source switch.

#### Scenario: Archived entries decode with the archived flag

- **GIVEN** `openspec list --archived --json` returns an archived entry
- **WHEN** the output crosses the typed contract
- **THEN** the entry SHALL preserve `archived: true` and the shared per-entry shape

#### Scenario: Nested findings are objective evidence

- **GIVEN** a plain `list --json` reports a namespace folder
- **WHEN** the output crosses the typed contract
- **THEN** the entry's `nested` member and the top-level `warnings` finding SHALL be preserved verbatim
- **AND** absent members SHALL stay absent (no synthesized empty states)

#### Scenario: Default list output remains compatible

- **GIVEN** `openspec list --json` without the new flags on a change set with no namespace folders
- **WHEN** the output crosses the typed contract
- **THEN** parsing SHALL succeed with neither `archived` nor `warnings` fabricated

### Requirement: Status Advisory Warnings Contract

OpenSpecUI 14 SHALL decode the OpenSpec 1.14 `status --json` top-level `warnings` member (unrecognized
`.openspec.yaml` key advisories) as optional typed evidence preserved verbatim with CLI ownership. Warnings
SHALL NOT gate Root readiness, action availability, or Apply state.

#### Scenario: Unrecognized metadata keys are preserved verbatim

- **GIVEN** a change's `.openspec.yaml` carries an unrecognized key and `status --json` reports it
- **WHEN** the payload crosses the typed contract
- **THEN** the warning string SHALL be preserved exactly as the CLI provided it
- **AND** OpenSpecUI SHALL NOT synthesize or reword a warning when the member is absent

#### Scenario: Warnings never gate actions

- **GIVEN** a status payload carries advisory warnings
- **WHEN** action availability is evaluated
- **THEN** gating SHALL remain unchanged by the warnings

### Requirement: Apply Task Source Locations Contract

The Apply Instructions task contract SHALL carry the OpenSpec 1.14 `sourcePath` (absolute) and `line`
(1-based) members as optional typed facts on each task. OpenSpecUI SHALL NOT re-derive or second-guess the
locations; they are CLI-owned evidence for which file and line each checkbox lives at.

#### Scenario: Located tasks decode with both members

- **GIVEN** `instructions apply --json` on an admitted 1.14 CLI returns located tasks
- **WHEN** the payload crosses the typed contract and its projection chain
- **THEN** each task SHALL preserve `sourcePath` and `line` with CLI provenance

#### Scenario: Older-shape tasks still parse

- **GIVEN** an Apply Instructions payload whose tasks lack the location members
- **WHEN** the payload crosses the typed contract
- **THEN** parsing SHALL succeed with both members absent
- **AND** no default location SHALL be fabricated

### Requirement: Spec Requirement Names Contract

The `show <spec> --type spec --json` contract SHALL carry the OpenSpec 1.14 optional `name` member on each
requirement and each scenario, preserved by CLI value through the spec-document contract and the Spec
Catalog projection chain. This surface is distinct from `show <change> --json --diff`.

#### Scenario: Names decode on a 1.14 spec document

- **GIVEN** an admitted 1.14 CLI returns a spec document whose requirements and scenarios carry names
- **WHEN** the payload crosses the typed contract and its projection chain
- **THEN** requirement names and scenario names SHALL be preserved by CLI value with provenance

#### Scenario: Older documents still parse without names

- **GIVEN** a spec document whose members lack `name`
- **WHEN** the payload crosses the typed contract
- **THEN** parsing SHALL succeed with the members absent
- **AND** a non-string `name` SHALL be rejected rather than silently accepted as typed evidence

### Requirement: Status Action Context Edit Roots Contract

Store-backed `status --json` `actionContext.allowedEditRoots` SHALL be preserved exactly as the CLI reports
it in both branches: with a declaring project on the current path, the array lists the implementation root
and the project root with the declaring-repo constraint; without one, the array lists the project root with
the constraint telling the agent to ask which repository to edit. OpenSpecUI SHALL NOT branch production
logic on the root count.

#### Scenario: Declaring project joins the edit roots

- **GIVEN** a store-backed change whose store is declared by a project on the current path
- **WHEN** status is projected
- **THEN** `allowedEditRoots` SHALL preserve the CLI-reported roots and constraint verbatim

#### Scenario: No declaring project asks the user

- **GIVEN** a store-backed change with no declaring project on the current path
- **WHEN** status is projected
- **THEN** `allowedEditRoots` SHALL preserve the CLI-reported single root and the ask-the-user constraint
- **AND** OpenSpecUI SHALL NOT synthesize an implementation root

### Requirement: Standalone Install Scope

The `version --json` install contract SHALL accept `scope: 'standalone'` as a legal value alongside
`global|project|temporary|source` (OpenSpec CLI 1.15 standalone distribution), decoded verbatim. Absence of
the value on older CLIs is unchanged behavior; no UI integration is in scope for this line.

#### Scenario: A standalone install's version payload decodes

- **GIVEN** a `version --json` payload whose `install.scope` is `'standalone'`
- **WHEN** the payload is decoded through `CliVersionSchema`
- **THEN** the decode SHALL succeed with the scope preserved verbatim

#### Scenario: The four historical scope values still decode

- **GIVEN** `version --json` payloads whose `install.scope` is respectively `'global'`, `'project'`,
  `'temporary'`, or `'source'`
- **WHEN** each payload is decoded through `CliVersionSchema`
- **THEN** every decode SHALL succeed with the scope preserved verbatim

### Requirement: OpenSpec 2.3 Typed Decode Surface

OpenSpecUI SHALL decode the 2.3 command surfaces it reads as typed contracts, and SHALL widen the two
decoders whose closed shapes would otherwise reject a real 2.3 payload. A failed decode reads as "no
evidence", so a shape mismatch is a correctness defect even when no surface displays the value.

#### Scenario: The lifecycle action list is typed and gated

- **GIVEN** the admitted OpenSpec CLI implements `lifecycle actions [--at <hook>] --json`
- **WHEN** OpenSpecUI asks for the hook list
- **THEN** the answer SHALL decode into typed hooks with resolved `mode`, `title`, `description?`, and
  `instructions`
- **AND** a non-admitted session SHALL receive the typed capability refusal before any argv exists

#### Scenario: Lifecycle failures stay failures

- **GIVEN** a project with a broken `lifecycle:` block, or an unknown `--at` hook
- **WHEN** the lifecycle action list is read
- **THEN** the CLI's `invalid_lifecycle_config` / `invalid_lifecycle_hook` envelope SHALL be preserved
- **AND** it SHALL NOT be presented as an empty hook list

#### Scenario: Instruction lifecycle evidence is optional

- **GIVEN** a project with lifecycle triggers configured for apply or archive
- **WHEN** `instructions apply|archive --json` is read
- **THEN** the optional `lifecycle` member SHALL decode with its `before`/`completed` phases and the
  CLI-authored `handling` text
- **AND** the member SHALL be absent, not empty, when nothing is configured
- **AND** it SHALL never gate apply state or task progress

#### Scenario: Bulk validation accepts a config item

- **GIVEN** a real `validate --all --json` payload carrying a `type: 'config'` item and a
  `summary.byType.config` bucket (measured at exit 1 for a broken lifecycle block)
- **WHEN** OpenSpecUI decodes it
- **THEN** the item type and summary bucket SHALL be accepted
- **AND** the report SHALL NOT fail closed into "no evidence"

#### Scenario: Update plans accept every 2.3 note code

- **GIVEN** a real `update --dry-run --json` plan carrying `edited-skills`, `global-skills`,
  `removed-skills`, or `left-alone-skills`
- **WHEN** OpenSpecUI decodes the plan
- **THEN** all six note codes SHALL be accepted
- **AND** the plan's arrays SHALL stay arrays even when empty

### Requirement: OpenSpec 2.4 Typed Decode Surface

OpenSpecUI 24 SHALL decode the OpenSpec 2.4 additions to surfaces it already renders, and SHALL NOT invent
contracts for CLI-owned surfaces it does not consume.

#### Scenario: The update plan reports whether an update would prompt

- **GIVEN** a pinned OpenSpec 2.4.2 executable and an admitted Root
- **WHEN** the update dry-run plan is decoded
- **THEN** the plan SHALL require a boolean `asks` that every 2.4 plan emits
- **AND** the Config Agents preview SHALL present it as direct-plane evidence, never as a gate on the update command

#### Scenario: Machine-wide skill writes are separate from the project plan

- **GIVEN** a dry run whose update would write global skills
- **WHEN** the plan is decoded
- **THEN** `globalSkills` SHALL carry `write`, optional `toolSelectionPending`, and per-path `{path, action, edit}` rows
- **AND** an absent `globalSkills` member SHALL mean no machine-wide write, never a synthesized empty object

#### Scenario: A preset may stand in for the change schema

- **GIVEN** a change whose `.openspec.yaml` declares `preset` and no `schema`
- **WHEN** entity metadata is parsed
- **THEN** the preset SHALL be accepted as the change's schema identity without an unusable-metadata warning
- **AND** metadata declaring neither `schema` nor `preset` SHALL still be reported as unusable
- **AND** a preset-linked change whose schema is not locally loadable SHALL degrade with distinct
  preset evidence, never the generic "schema is not available" warning and never an invented
  `schemas --json` call

#### Scenario: Preset evidence survives our own payload rebuild

- **GIVEN** a 2.4 CLI payload carrying `preset` on `status`, `instructions`, or `new change`, or
  `binding` on a root output
- **WHEN** OpenSpecUI rebuilds those payloads through its explicit projections
- **THEN** the members SHALL survive as typed optional facts
- **AND** an absent member SHALL stay absent rather than become `null` or an empty string

#### Scenario: A machine-wide write section is not inferred on a 2.4.0 session

- **GIVEN** a 2.4.0 executable, whose plan cannot report `globalSkills` at all
- **WHEN** the plan decodes without that member
- **THEN** the projection SHALL NOT claim that no machine-wide write exists
- **AND** the member's absence SHALL be attributed to the executable's line rather than to observed disk state

#### Scenario: A store pointer may request a dedicated checkout

- **GIVEN** `openspec/config.yaml` declaring `store: {id, checkout: dedicated}`
- **WHEN** the Project Binding projection parses the pointer
- **THEN** it SHALL report the declared Store id together with its checkout kind
- **AND** the string form SHALL keep reporting the shared checkout default
- **AND** a shape that is neither the id nor the map SHALL remain an invalid-pointer diagnostic

#### Scenario: Root and lifecycle evidence carry the 2.4 members

- **GIVEN** a pinned OpenSpec 2.4.2 executable
- **WHEN** Doctor and lifecycle-action JSON are decoded
- **THEN** Doctor root evidence SHALL admit the optional `binding` member
- **AND** lifecycle evidence SHALL admit the optional per-scope `presets` member
- **AND** neither member SHALL create mutation authority in OpenSpecUI

### Requirement: OpenSpec 2.5 Typed Decode Surface

OpenSpecUI 25 SHALL decode the OpenSpec 2.5 `instructions apply --json` addition: a required `trackingFiles` array naming each existing tracked-task file once, empty when tracking is unconfigured or no file exists. `tasks` SHALL remain required and read verbatim while deprecated upstream. Both SHALL be evidence only and SHALL NOT gate apply state, progress authority, or action unlock.

#### Scenario: trackingFiles decodes on the admitted line

- **GIVEN** a real 2.5.0 `instructions apply --json` success payload with `trackingFiles`
- **WHEN** the payload is decoded through the CLI contract and projected through the Apply instructions schema
- **THEN** every path SHALL survive verbatim in order
- **AND** an empty `trackingFiles` array SHALL remain an empty array, not a missing member

#### Scenario: Absent trackingFiles is a decode failure on the admitted line

- **GIVEN** a payload missing `trackingFiles`
- **WHEN** it is decoded as a 2.5 success payload
- **THEN** the CLI success schema SHALL reject it because 2.5 always emits the member

#### Scenario: Deprecated tasks remains readable and typed

- **GIVEN** a 2.5.0 payload whose `tasks` list carries source locations
- **WHEN** the payload is projected
- **THEN** `tasks` SHALL remain required and preserved verbatim
- **AND** neither `trackingFiles` nor `tasks` SHALL alter `state` or progress arithmetic

#### Scenario: Unreadable tracked files remain listed

- **GIVEN** a 2.5.0 payload whose `trackingFiles` lists a matched unreadable path also named in `unavailableTrackingFiles`
- **WHEN** the payload is projected
- **THEN** `trackingFiles` SHALL still list that path
- **AND** `progress` SHALL keep the CLI's readable-only counts

<!--
Orthogonal intents (created 2026-07-23 Asia/Shanghai):
1. Specify runtime validation for browser-visible hosted projection envelopes.
2. Specify static provenance that does not fabricate backend CLI execution evidence.
3. Specify physical/reactive settlement for reusable projection inputs.

Original request (2026-07-23): "走查任务直接到新的change中做。你目前的工作就是：review + interview + replan(write new openspec change)"
Original request (2026-07-15): "操作成功底层是要推送变更的，然后让多端基于订阅拉取更新。"
-->

# projection-contract-truth Specification

## Purpose

Define runtime-validated browser projection envelopes, truthful static provenance, and physical/reactive settlement
for reusable projection inputs.

## Requirements

### Requirement: Runtime-Validated Hosted Projection Boundary

The system SHALL decode every browser-visible hosted health, Store, Root Context, and mutation envelope
through browser-safe shared schemas before projecting it into typed state. A malformed envelope SHALL
remain contract/transport evidence and MUST NOT be asserted as available data, Root authority, Store
result, or mutation terminal truth.

#### Scenario: Malformed backend payload does not become typed projection data

- **GIVEN** a hosted HTTP or RPC response has a successful transport status but violates its published schema
- **WHEN** the App decodes the response
- **THEN** it SHALL surface a typed contract failure
- **AND** it SHALL NOT expose the payload as an available Store, Root Context, health, or mutation record

### Requirement: Static Projection Has No Live Execution Evidence

The static provider SHALL preserve published source and policy facts without synthesizing CLI success, exit code,
stdout, stderr, transport, live root, or live mutation evidence. When an export captured a Schema-resolution
failure, it SHALL preserve that historical CLI fact as a typed failed observation containing the CLI source, selected
Root selector and resolved root availability, diagnostics, stdout, stderr, exit code, payload, and contract error
where supplied. Live and static source-aware catalog mapping SHALL share one browser-safe representation where their
real facts overlap.

#### Scenario: Included static Reference source remains static provenance

- **GIVEN** a static export includes a Reference source according to snapshot policy
- **WHEN** the static provider renders its catalog provenance
- **THEN** it SHALL expose the actual published source/policy state
- **AND** it SHALL carry no fabricated live CLI execution result
- **AND** it SHALL NOT grant live mutation authority

#### Scenario: Omitted or unavailable static catalog preserves only its published policy fact

- **GIVEN** a static snapshot records `omit`, `none`, or has no Reference-policy inventory
- **WHEN** the static provider renders the Referenced Spec List
- **THEN** it SHALL render the exact published omission, absence, or unavailable-inventory condition
- **AND** it SHALL NOT rewrite that condition as a live empty/current Reference observation
- **AND** it SHALL NOT invent per-Store source identity, diagnostics, or execution evidence

#### Scenario: Unrecorded Store route identity does not become published provenance

- **GIVEN** a static Referenced Spec route names a Store but the applicable snapshot fact retains no Store identity
- **WHEN** the static Spec detail renders its unavailable condition
- **THEN** it SHALL describe only the snapshot condition
- **AND** it SHALL NOT label the route Store as a published/observed Reference Store
- **AND** it SHALL carry no fabricated live execution result

#### Scenario: Captured static Schema failure retains the complete CLI observation

- **GIVEN** static export captured a Schema-resolution failure
- **WHEN** any static Config or Schema access path consumes that capture
- **THEN** it SHALL preserve CLI source, Root/selector availability, diagnostics, stdout, stderr, exit code, payload,
  and contract error where supplied
- **AND** it SHALL identify the result as a captured failure rather than a current live observation

#### Scenario: A failed static Schema capture cannot become an empty catalog

- **GIVEN** a static snapshot contains a failed Schema capture
- **WHEN** a list-only or detail Config path reads schemas
- **THEN** that path SHALL propagate the typed captured failure
- **AND** SHALL NOT return a successful empty Schema array, synthesize fallback details, or grant mutation authority

#### Scenario: Every static Schema accessor propagates one captured failure

- **GIVEN** a static snapshot contains a failed Schema capture
- **WHEN** list, bundle, detail, resolution, template, file, YAML, or template-content access is requested
- **THEN** every accessor SHALL propagate the same typed captured failure boundary
- **AND** SHALL NOT return `null`, empty text, `[]`, or partial Schema data as a successful result

### Requirement: Reactive Projection Input Settlement

The system SHALL perform data-bearing writes that invalidate reusable projections through the shared
physical/reactive write path and SHALL settle reactive file/directory/existence/stat state before reporting
the write complete to a dependent projection. Native unobserved filesystem I/O MUST NOT be the sole
commit path for a reactive projection input.

#### Scenario: Git refresh input settles before projection reads it

- **GIVEN** a user requests a Dashboard Git refresh
- **WHEN** the Server writes the refresh input
- **THEN** the shared physical/reactive writer SHALL settle the observed input before a dependent Git
  projection treats the request as current
- **AND** a removed settlement transition SHALL cause the focused invalidation proof to fail

### Requirement: CLI Resolution Failure Retains Its Source

When a supported OpenSpec CLI returns a typed Schema-resolution or archived-validation failure, OpenSpecUI SHALL
preserve its CLI source, selector, diagnostics, root availability, stdout, stderr, exit code, payload, contract
error, and refresh state distinctly from last-known-good data. It SHALL NOT convert the failure into an empty
successful projection.

#### Scenario: Cached schemas survive a new root failure

- **GIVEN** Config has a prior successful schema projection
- **AND** a later `schemas --json` result is a selected-Root failure envelope
- **WHEN** the projection refreshes
- **THEN** the prior schema list MAY remain readable as stale display data
- **AND** the new Root failure SHALL be visible as current CLI evidence
- **AND** stale display data SHALL not authorize Config mutation

### Requirement: Static Projection Does Not Invent Line-Current Runtime Evidence

Static exports MAY include captured OpenSpecUI-12 compatibility or policy facts but SHALL NOT synthesize live
Schema resolution, archived validation, archive retirement, requirement diffs, batch status, validation
findings, or global Agent filesystem observations.

#### Scenario: Static archive evidence is absent

- **GIVEN** a static export contains no captured archived-validation result
- **WHEN** Change Evidence renders
- **THEN** it SHALL identify the evidence as unavailable in the static snapshot
- **AND** SHALL NOT display a fabricated pass, failure, root, or Agent repair state

#### Scenario: Static diff evidence is absent

- **GIVEN** a static export contains no captured requirement-diff payload
- **WHEN** Change Detail renders a MODIFIED delta
- **THEN** the delta SHALL present its captured local content only
- **AND** SHALL NOT display a locally recomputed diff or a fabricated upstream warning

#### Scenario: Static findings evidence is absent

- **GIVEN** a static export contains no captured validation-findings payload
- **WHEN** the validation evidence surface renders
- **THEN** it SHALL identify the findings evidence as unavailable in the static snapshot
- **AND** SHALL NOT display a fabricated findings document, informational item, or filtered count

### Requirement: Generator Evidence Follows the Admitted CLI

Generator staleness evidence SHALL follow the admitted OpenSpec CLI line and that line's own provenance
format: a 2.5 skill set is current when the skills installer's lock records an admitted 2.5 release, a
retired line's artifacts SHALL carry their historical evidence, and the pinned constant SHALL state the
2.5.0 baseline. A session running a retired CLI line SHALL NOT receive the v25 registry's interpretations.

#### Scenario: Live version is never fabricated

- **GIVEN** an Agent projection cannot resolve the running CLI version
- **WHEN** generator evidence is computed
- **THEN** the projection SHALL report unresolved evidence
- **AND** SHALL NOT present the pinned constant as the observed version

#### Scenario: Stale generated state is line-aware

- **GIVEN** on-disk Agent artifacts carry `generatedBy: 1.13.2` while the admitted CLI line is 2.5
- **WHEN** generator evidence is computed
- **THEN** the artifacts SHALL be reported as stale with the generator version as evidence
- **AND** artifacts generated by an admitted 2.5.x generator SHALL NOT be reported stale

#### Scenario: Provenance format follows the line

- **GIVEN** the 2.5 line writes no `generatedBy` frontmatter and records its release in the skills lock
- **WHEN** generator evidence is computed for a delivered shared-global skill set
- **THEN** the lock SHALL provide the provenance
- **AND** the absence of a frontmatter stamp alone SHALL NOT be reported stale
- **AND** a line that does stamp `generatedBy` SHALL keep being read from the stamp

#### Scenario: Staleness tracks the admitted line

- **GIVEN** Agent artifacts generated by the pinned 2.5.0 CLI in an admitted 2.5.x session
- **WHEN** tool init state is projected
- **THEN** the artifacts SHALL read current against the 2.5.0 pinned generator baseline
- **AND** artifacts generated by older lines SHALL retain their historical generated-version evidence and
  any staleness interpretation the admitted CLI owns

### Requirement: CLI-Owned Evidence Decoding

Every OpenSpec 2.5 member OpenSpecUI consumes SHALL be decoded from the CLI's own emission and SHALL
preserve upstream's absent-versus-empty distinction: a member upstream omits is absent here, never
`null`, `false`, or an empty collection synthesized to fill the shape.

#### Scenario: A required plan member is required

- **GIVEN** a real 2.5.0 `update --dry-run --json` payload and a real 2.5.0 `instructions apply --json` payload
- **WHEN** both are parsed
- **THEN** `asks` SHALL be required because 2.5 always emits it
- **AND** `trackingFiles` SHALL be required on the Apply payload because 2.5 always emits it
- **AND** a payload missing either SHALL fail the decode rather than default to `false` or `[]`

#### Scenario: trackingFiles is a required 2.5 member

- **GIVEN** a real 2.5.0 `instructions apply --json` payload
- **WHEN** the payload is decoded and projected
- **THEN** `trackingFiles` SHALL be required and preserved verbatim as an array
- **AND** an empty array SHALL stay an empty array rather than being dropped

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

#### Scenario: An optional member has no default

- **GIVEN** a plan with no machine-wide skill writes
- **WHEN** the plan is parsed
- **THEN** `globalSkills` SHALL be absent
- **AND** the presentation SHALL NOT render an empty "global skills" section

#### Scenario: Preset errors pass through as string codes

- **GIVEN** a 2.5.0 status failure carrying `preset_unreadable` or a config-edit failure code
- **WHEN** the diagnostic envelope is decoded
- **THEN** the code SHALL pass through verbatim
- **AND** it SHALL never be reinterpreted as an empty successful result

#### Scenario: Preset identity replaces schema identity, never both

- **GIVEN** change metadata declaring `preset`
- **WHEN** the entity projection resolves its schema binding
- **THEN** the preset name SHALL be the reported identity
- **AND** a metadata document declaring both SHALL still report the schema it names

#### Scenario: Doctor and lifecycle members are passthrough-safe evidence

- **GIVEN** a 2.5.0 Doctor payload carrying `root.binding` and a lifecycle payload carrying `presets`
- **WHEN** both are decoded by their typed schemas
- **THEN** the members SHALL be typed on the schema rather than surviving only by passthrough
- **AND** neither SHALL gate any action authority

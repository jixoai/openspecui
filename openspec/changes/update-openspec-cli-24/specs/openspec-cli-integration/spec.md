
<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. The admitted window rotates to OpenSpecUI 24: stable >=2.4.0 <2.5.0 current and recommended.
2. 2.3 (the whole v23 window) joins the retired lines; >=2.5.0 is blocked; 2.0-2.2 stay below the floor.
3. Every inherited scenario body states the v24 classification; the 23-era scenario titles stay as identity.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

## MODIFIED Requirements

### Requirement: CLI Discovery and Version Enforcement

OpenSpecUI 24 SHALL classify stable OpenSpec CLI `>=2.4.0 <2.5.0` as supported, current, and recommended.
OpenSpec CLI `<2.4.0` (including the whole 1.x history and the 2.0-2.3 lines below this floor),
every prerelease, `>=2.5.0`, and an unparseable version SHALL be incompatible and blocked by default.
When an incompatible executable is available, the mismatch Dialog MAY expose `Skip version check`; that
action SHALL bypass only the current Web page runtime's admission gate and SHALL NOT change the detected
version, compatibility evidence, CLI payloads, downstream errors, or product support claim.

Scenario titles below are inherited scenario identity: an "Accept ..." title names that line's historical
admission era, while every scenario body states the OpenSpecUI 24 classification (retired and blocked).

#### Scenario: Accept the current 1.14 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.14.x executable that OpenSpecUI 14 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.14 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges `>=2.4.0 <2.5.0`

#### Scenario: Retire the v15 admission window

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.15.x executable that OpenSpecUI 15 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.15 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Retire the pre-2.3 majors

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 2.0.x, 2.1.x, or 2.2.x executable
- **WHEN** admission is evaluated
- **THEN** the line SHALL be blocked by default as below the admitted floor
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges `>=2.4.0 <2.5.0`

#### Scenario: Retire the v16 admission window

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.17.x executable that OpenSpecUI 17 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.17 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges `>=2.4.0 <2.5.0`

#### Scenario: Block unsupported version forms

- **GIVEN** OpenSpecUI 24 detects CLI 2.3.0-beta.1, the stable upper bound 2.5.0, or an unparseable version
- **WHEN** admission is evaluated
- **THEN** the mismatch Dialog SHALL block normal interactions
- **AND** the mismatch evidence SHALL name the accepted and recommended ranges

#### Scenario: Retire the v13 admission window

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.13.x executable that OpenSpecUI 13 admitted
- **WHEN** admission is evaluated
- **THEN** the retired line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Accept the current 1.13 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.13.x executable that OpenSpecUI 13 admitted
- **WHEN** admission is evaluated
- **THEN** the retired 1.13 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges `>=2.4.0 <2.5.0`

#### Scenario: Retire the v12 admission window

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.12.x executable that OpenSpecUI 12 admitted
- **WHEN** admission is evaluated
- **THEN** the retired line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Accept the current 1.12 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.12.x executable that OpenSpecUI 12 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 1.12 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Retire the v11 admission window

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.10.x or 1.11.x executable that OpenSpecUI 11
  admitted
- **WHEN** admission is evaluated
- **THEN** the retired line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Accept the supported non-current 1.10 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.10.x executable that OpenSpecUI 11 admitted as its
  supported non-current line
- **WHEN** admission is evaluated
- **THEN** the retired 1.10 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Accept the current 1.11 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.11.x executable that OpenSpecUI 11 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 1.11 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Accept the supported non-current 1.8 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.8.x executable that OpenSpecUI 9 admitted as its
  supported non-current line
- **WHEN** admission is evaluated
- **THEN** the retired 1.8 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Accept the current 1.9 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.9.x executable that OpenSpecUI 9 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 1.9 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Accept the adapted 1.7 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 1.7.x executable that OpenSpecUI 7 admitted as its
  adapted line
- **WHEN** admission is evaluated
- **THEN** the retired 1.7 line SHALL remain blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges

#### Scenario: Block OpenSpec CLI 1.6

- **GIVEN** OpenSpecUI 24 detects an available OpenSpec CLI 1.6.x executable
- **WHEN** admission is evaluated
- **THEN** the mismatch Dialog SHALL block normal interactions
- **AND** SHALL identify the v24 accepted and recommended ranges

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

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 2.3.x executable that OpenSpecUI 23 admitted as its
  current and recommended line
- **WHEN** admission is evaluated
- **THEN** the retired 2.3 line SHALL be blocked by default
- **AND** the mismatch evidence SHALL name the v24 accepted and recommended ranges `>=2.4.0 <2.5.0`

#### Scenario: Accept the current 2.4 line

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 2.4.0 or 2.4.1 executable
- **WHEN** admission is evaluated
- **THEN** the version SHALL be classified as current and recommended
- **AND** both the window floor 2.4.0 and the pinned 2.4.1 patch SHALL be admitted

#### Scenario: Block the next series preemptively

- **GIVEN** OpenSpecUI 24 detects a stable OpenSpec CLI 2.5.0 executable
- **WHEN** admission is evaluated
- **THEN** the version SHALL be classified as unsupported
- **AND** 2.5 SHALL NOT be described as admitted or pre-claimed

## ADDED Requirements

### Requirement: OpenSpec 2.4 Typed Decode Surface

OpenSpecUI 24 SHALL decode the OpenSpec 2.4 additions to surfaces it already renders, and SHALL NOT invent
contracts for CLI-owned surfaces it does not consume.

#### Scenario: The update plan reports whether an update would prompt

- **GIVEN** a pinned OpenSpec 2.4.1 executable and an admitted Root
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

- **GIVEN** a pinned OpenSpec 2.4.1 executable
- **WHEN** Doctor and lifecycle-action JSON are decoded
- **THEN** Doctor root evidence SHALL admit the optional `binding` member
- **AND** lifecycle evidence SHALL admit the optional per-scope `presets` member
- **AND** neither member SHALL create mutation authority in OpenSpecUI

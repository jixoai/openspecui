<!--
Orthogonal intents (created 2027-01-01 Asia/Shanghai):
1. Rotate the admitted window to OpenSpecUI 25 (>=2.5.0 <2.6.0); 2.4 joins the retired lines.
2. Keep every inherited scenario identity while stating the v25 classification in each body.
3. Add the 2.5 typed decode surface for apply `trackingFiles` and deprecated `tasks`.

Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

## MODIFIED Requirements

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

## ADDED Requirements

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

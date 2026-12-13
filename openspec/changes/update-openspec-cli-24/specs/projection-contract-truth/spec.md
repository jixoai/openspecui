<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. The 2.4 plan contract is decoded as CLI evidence, never re-derived locally.
2. Absent optional members mean "upstream said nothing", never a synthesized default.
3. Preset-linked and preset-only metadata remain one identity fact, not two code paths.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

## ADDED Requirements

### Requirement: CLI-Owned Evidence Decoding

Every OpenSpec 2.4 member OpenSpecUI consumes SHALL be decoded from the CLI's own emission and SHALL
preserve upstream's absent-versus-empty distinction: a member upstream omits is absent here, never
`null`, `false`, or an empty collection synthesized to fill the shape.

#### Scenario: A required plan member is required

- **GIVEN** a real 2.4.1 `update --dry-run --json` payload
- **WHEN** the plan is parsed
- **THEN** `asks` SHALL be required by the contract, because 2.4 always emits it
- **AND** a payload missing it SHALL fail the decode rather than default to `false`

#### Scenario: An optional member has no default

- **GIVEN** a plan with no machine-wide skill writes
- **WHEN** the plan is parsed
- **THEN** `globalSkills` SHALL be absent
- **AND** the presentation SHALL NOT render an empty "global skills" section

#### Scenario: Preset identity replaces schema identity, never both

- **GIVEN** change metadata declaring `preset`
- **WHEN** the entity projection resolves its schema binding
- **THEN** the preset name SHALL be the reported identity
- **AND** a metadata document declaring both SHALL still report the schema it names

#### Scenario: Doctor and lifecycle members are passthrough-safe evidence

- **GIVEN** a 2.4.1 Doctor payload carrying `root.binding` and a lifecycle payload carrying `presets`
- **WHEN** both are decoded by their typed schemas
- **THEN** the members SHALL be typed on the schema rather than surviving only by passthrough
- **AND** neither SHALL gate any action authority

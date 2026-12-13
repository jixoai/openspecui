<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. The Agent delivery inventory requirement rotates to the v24 line.
2. Config Agents renders the 2.4 dry-run's `asks` and machine-wide skill rows as CLI evidence.
3. Project Binding reads the 2.4 store pointer map form without acquiring checkout authority.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

## RENAMED Requirements

- FROM: `### Requirement: OpenSpecUI 23 Agent Delivery Inventory`
- TO: `### Requirement: OpenSpecUI 24 Agent Delivery Inventory`

## MODIFIED Requirements

### Requirement: OpenSpecUI 24 Agent Delivery Inventory

`/config/agents` SHALL select the official Agent inventory from the admitted running OpenSpec CLI version and
SHALL report delivery where that line actually writes it. The v24 line carries the 2.3 inventory forward
unchanged (Amazon Q Developer retired at 2.0, 38 installer-catalog tools added at 2.1) and delivers skills
through one shared `~/.agents/skills` copy linked into each tool's own skills tree, with no command files at
all. Registry metadata SHALL remain distinguishable from delivered state, and a retired line SHALL project no
v24 inventory.

Scenario titles below are inherited scenario identity: a title that names an older line names the era that introduced the check, while every scenario body states the OpenSpecUI 24 classification.

#### Scenario: Series rotation carries the physical inventory forward

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x
- **WHEN** the Agent inventory is listed
- **THEN** the projected inventory SHALL equal the 2.4 admitted inventory: 49 registry-declared tools
  plus the 38 installer-catalog tools, minus the retired Amazon Q Developer, for **87** admitted entries
- **AND** each entry's provenance SHALL be distinguishable (registry-declared vs installer-catalog)
- **AND** generator-version evidence SHALL reflect the 2.4.1 pinned baseline

#### Scenario: A retired-line session projects no v15 inventory

- **GIVEN** the running OpenSpec CLI is stable 2.3.x after the v24 admission gate
- **WHEN** the Agent inventory is evaluated
- **THEN** the v17 registry selection SHALL be empty for that session
- **AND** the UI SHALL NOT present the retired line's snapshot as the current inventory

#### Scenario: Project and global roots remain distinct

- **GIVEN** MiniMax Code declares a dedicated global skills root and Codex declares a project-relative
  skills folder
- **WHEN** Agent delivery is projected for a 2.4 session
- **THEN** MiniMax evidence SHALL identify its dedicated user-global root
- **AND** Codex SHALL be reported as shared-global, delivered through the canonical
  `~/.agents/skills` tree, because upstream's installer maps it to the universal agent
- **AND** a tool whose installer names its own global folder (Claude Code, Cursor's declared
  folder, AstrBot's `~/.astrbot/data/skills`) SHALL report that folder instead

#### Scenario: The global root comes from the installer catalog

- **GIVEN** a tool's project folder does not predict its global folder (`astrbot`:
  `data/skills` in a project, `~/.astrbot/data/skills` globally)
- **WHEN** its delivery scope is resolved
- **THEN** the global root SHALL come from the generated installer facts, not from a naming rule
- **AND** a tool the installer cannot deliver globally (`eve`, `promptscript`) SHALL be project-only
- **AND** its project root SHALL be the reported delivery rather than an invented global path

#### Scenario: A broken link tree is not a complete install

- **GIVEN** the canonical `~/.agents/skills` tree holds every commissioned skill
- **AND** the tool's own `skills/` tree is missing those entries
- **WHEN** Agent delivery is projected
- **THEN** that tool SHALL report the missing workflows rather than the canonical tree's contents
- **AND** a universal `.agents` target, which reads the canonical tree directly, SHALL still report complete

#### Scenario: A copied tool tree is delivery

- **GIVEN** upstream linked the shared skills into a tool tree, or fell back to copying where links cannot be made
- **WHEN** Agent delivery is projected
- **THEN** either form SHALL satisfy delivery
- **AND** the projection SHALL NOT require a symlink to prove installation

#### Scenario: A project may keep its own skills

- **GIVEN** a project holds `<project>/.agents/skills/.openspec-target`, or records
  `skillsScope: project` in `openspec/config.yaml`
- **WHEN** Agent delivery is projected
- **THEN** that project's own skills tree SHALL be the delivery root for every tool
- **AND** the global tree SHALL NOT be counted as its delivery
- **AND** the installed marker SHALL be accepted as evidence, because `init` chooses project scope
  by itself when a selected tool cannot be delivered globally

#### Scenario: Zed is a 1.10-line skills-only target

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x
- **WHEN** the Agent inventory is listed
- **THEN** Zed Agent SHALL appear as a skills-only project target writing `.agents/skills`
- **AND** it SHALL NOT be offered with a command surface
- **GIVEN** the admitted OpenSpec CLI is stable 1.9.x or older
- **WHEN** the Agent inventory is listed
- **THEN** Zed Agent SHALL be unavailable for that line

#### Scenario: Antigravity migration is objective

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x and OpenSpec-managed Antigravity artifacts exist at
  `.agent/`
- **WHEN** Agent delivery is projected
- **THEN** OpenSpecUI SHALL report `.agents/skills` and `.agents/workflows` as current roots with `.agent` as
  legacy/migration evidence
- **AND** SHALL NOT delete or move the files without an explicit official CLI operation

#### Scenario: Antigravity remains on its 1.10 root

- **GIVEN** OpenSpec-managed Antigravity artifacts were generated by a 1.10-era CLI at `.agent/` and the
  admitted OpenSpec CLI is stable 2.4.x
- **WHEN** Antigravity delivery is projected
- **THEN** `.agent` SHALL appear only as legacy/migration evidence toward the `.agents` roots
- **AND** the retired 1.10-era current-root interpretation SHALL NOT be projected for that session

#### Scenario: Codex migration is objective

- **GIVEN** OpenSpec-managed Codex skills exist at `.codex/skills` but not `.agents/skills`
- **WHEN** Agent delivery is projected
- **THEN** OpenSpecUI SHALL report legacy/migration evidence
- **AND** SHALL NOT report `.codex` as the current expected root
- **AND** SHALL NOT delete or move the files without an explicit official CLI operation

#### Scenario: Shared skills-root ownership is three-valued

- **GIVEN** the `.agents/skills` tree may be owned by `codex`, `zed`, the vendor-neutral `agents` target, or
  since OpenSpec 1.14 by `amp` or `gsd`
- **WHEN** Agent delivery is projected
- **THEN** the owner evidence SHALL come from the official marker and arbitration rules
- **AND** Antigravity SHALL be identified as commands-only at that root, never the skills writer
- **AND** co-located targets SHALL be presented as sharing one physical tree

#### Scenario: SourceCraft Code Assistant enters at 1.12

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x
- **WHEN** the Agent inventory is listed
- **THEN** SourceCraft Code Assistant SHALL appear with its declared skills root `.codeassistant/skills` and
  declared command path `.codeassistant/commands/opsx-<id>.md` as registry metadata, not as a 2.4 write target
- **AND** its skills SHALL be presented as natural-language referenced with no slash-command surface for
  skills
- **AND** it SHALL NOT declare an IDE restart requirement or any migration
- **GIVEN** the admitted OpenSpec CLI is stable 1.11.x or older
- **WHEN** the Agent inventory is listed
- **THEN** SourceCraft Code Assistant SHALL be unavailable for that line

#### Scenario: Ten 1.14 tools enter the official inventory

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x
- **WHEN** the Agent inventory is listed
- **THEN** Amp (`.agents` root, detection `.amp`), GSD (`.agents` root, detection `.gsd`), AtomCode
  (`.atomcode`), Code Studio (`.codestudio`, IDE restart), DeepSeek Harness (skills-only `.dsh`), EasyCode
  (`.easycode`, TOML commands), GigaCode (`.gigacode`), Grok Build (skills-only `.grok`), Veai (skills-only
  `.veai`), and Warp (`.warp`, detection `WARP.md`) SHALL appear with their official capability and path
  metadata
- **AND** the skills-only entries SHALL NOT be offered with a command surface
- **GIVEN** the admitted OpenSpec CLI is stable 1.13.x or older
- **WHEN** the Agent inventory is listed
- **THEN** no 1.14-line target SHALL appear as stale, missing, or generated for that session

#### Scenario: Registry labels and command paths rotate as physical facts

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x
- **WHEN** the Agent inventory is listed
- **THEN** IBM Bob SHALL appear by its full product name
- **AND** Kilo Code commands SHALL project `.kilo/command/` with the retired `.kilocode/workflows/` path as
  legacy/cleanup evidence only

#### Scenario: Select the version-specific official inventory

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x
- **WHEN** the Agent inventory is listed
- **THEN** Zed Agent SHALL appear with the shared `.agents/skills` root and Antigravity SHALL declare the
  `.agents` roots with `.agent` as legacy
- **AND** SourceCraft Code Assistant, Command Code, MiniMax Code, Rovo Dev CLI, and Shared `.agents` skills
  SHALL retain their individual capability and path metadata
- **AND** an IDE restart requirement SHALL remain visible only where that line declares it for a tool it
  actually writes for
- **GIVEN** the admitted OpenSpec CLI is stable 1.13.x or older
- **WHEN** the Agent inventory is listed
- **THEN** no 1.14-line target SHALL appear as stale, missing, or generated for that session

#### Scenario: Command metadata does not imply command delivery

- **GIVEN** the v24 registry still declares command paths for many tools
- **WHEN** Agent delivery is projected
- **THEN** those paths SHALL appear as registry metadata or legacy evidence
- **AND** no tool SHALL be reported as expecting a command file from that line
- **AND** a project's leftover pre-2.0 command files SHALL be presented as removable evidence

#### Scenario: One missing adapter does not invalidate unrelated command evidence

- **GIVEN** a CLI line that still generates command files has no adapter for one registry entry
- **WHEN** OpenSpecUI loads generated command evidence
- **THEN** that entry SHALL be unavailable with version-scoped evidence
- **AND** command evidence for every independently supported adapter SHALL remain available

#### Scenario: Retained physical state keeps the selected inventory

- **GIVEN** an admitted 2.4 Agent projection observes a filesystem or Environment replacement
- **WHEN** its retained physical states recompute
- **THEN** the replacement SHALL use the same 2.4-selected registry as the initial projection
- **AND** SHALL NOT reintroduce retired-line targets from a process-global registry

#### Scenario: Direct Init uses the projected registry

- **GIVEN** an admitted 2.4 Agent projection includes a tool
- **WHEN** a caller directly requests Init with a tool outside the projected registry in an explicit `tools`
  array
- **THEN** the Router SHALL reject the tool before a CLI process starts
- **AND** SHALL preserve the CLI-owned literal `tools: 'all'` without rewriting it from the projected
  inventory

#### Scenario: Absence of provenance is not staleness

- **GIVEN** a 2.3 project-scope install records no provenance anywhere (the lock covers global
  installs only)
- **WHEN** generator evidence is computed
- **THEN** the tool SHALL NOT be reported `stale-version` for the missing stamp
- **AND** `stale-version` SHALL require a stamp that names a line this build does not admit

#### Scenario: Generator provenance comes from the installer lock

- **GIVEN** a 2.3 install wrote no `generatedBy` stamp into any `SKILL.md`
- **AND** the skills installer recorded `ref: v2.3.0` in `.agents/.skill-lock.json`
- **WHEN** Agent delivery is projected
- **THEN** the delivered skills SHALL read as generated by 2.3.0
- **AND** they SHALL NOT be reported `stale-version` for lacking a frontmatter stamp
- **AND** `XDG_STATE_HOME` SHALL relocate the lock exactly as upstream resolves it

#### Scenario: An uninstalled tool inherits no provenance

- **GIVEN** a shared-global tool delivers no skills
- **WHEN** Agent delivery is projected
- **THEN** its generator version SHALL be absent
- **AND** it SHALL NOT inherit the lock provenance of another tool's install

#### Scenario: Update repairs drifted command files through the CLI

The title is inherited scenario identity from the era that introduced the check; 2.3 generates no
command files, so the check now reads as reconcile-by-fingerprint with no command output.

- **GIVEN** the admitted OpenSpec CLI is stable 2.4.x and a project holds generated artifacts from an older release
- **WHEN** the Agent Update action runs the official `openspec update`
- **THEN** the CLI SHALL upgrade artifacts from any release since 0.12 in one run
- **AND** it SHALL remove only unedited generated files and list edited ones it keeps
- **AND** it SHALL NOT write command files, because that line generates none
- **AND** OpenSpecUI SHALL present the CLI's own reconcile evidence without parallel drift detection

#### Scenario: Retired delivery is evidence, not a lever

- **GIVEN** a project config still carries `delivery: both|skills|commands`
- **WHEN** `/config/agents` renders it
- **THEN** the value SHALL appear as retired evidence explaining that 2.0 ignores it
- **AND** it SHALL NOT be presented as a control that changes what gets written
- **AND** saving the policy SHALL still preserve the key so older configs keep parsing

## ADDED Requirements

### Requirement: Config Agents Update Plan Evidence

The Config Agents owner SHALL present the CLI's own update-plan evidence without inventing gates or
authority: `asks` is a direct-plane fact about whether an interactive update would prompt, and
`globalSkills` rows describe machine-wide skill writes that sit outside the project plan. Neither fact
SHALL enable, disable, or replace the real update or repair commands, and neither SHALL be inferred
locally from filesystem state.

#### Scenario: A plan that would prompt says so

- **GIVEN** a decoded 2.4 update plan whose `asks` is true
- **WHEN** the Config Agents preview renders
- **THEN** the preview SHALL state that an interactive update would prompt
- **AND** it SHALL keep the update command available, because `--force` is the CLI-owned override

#### Scenario: Machine-wide skill rows stay outside the project plan

- **GIVEN** a decoded plan whose `globalSkills.changes` lists edited or removed skills
- **WHEN** the preview renders
- **THEN** those rows SHALL appear in their own section named by the plan's `write` classification
- **AND** `toolSelectionPending` SHALL be stated when present rather than presented as a complete list
- **AND** an absent `globalSkills` member SHALL NOT render an empty section

### Requirement: Project Binding Store Pointer Forms

Project Binding SHALL read `openspec/config.yaml`'s `store:` declaration in both forms the admitted CLI
accepts — a Store id, or `{id, checkout}` — and SHALL present the checkout kind as an observed
declaration. It SHALL NOT create, bind, or unbind checkouts; those mutations remain CLI-owned.

#### Scenario: A dedicated checkout declaration is readable

- **GIVEN** a project config declaring `store: {id: team-store, checkout: dedicated}`
- **WHEN** Project Binding renders
- **THEN** the declared Store id and the dedicated checkout kind SHALL both be visible
- **AND** no checkout create, bind, or unbind control SHALL be offered

#### Scenario: Saving a binding preserves the checkout kind

- **GIVEN** a project config declaring `store: {id: team-store, checkout: dedicated}` and a user saving
  an unrelated Project Binding edit through the Config owner
- **WHEN** the binding update is written
- **THEN** the `store` node SHALL retain the dedicated checkout kind
- **AND** the write SHALL NOT flatten the declaration into the bare Store id

#### Scenario: A malformed pointer stays an explicit diagnostic

- **GIVEN** a `store:` value that is neither a non-empty id nor the `{id, checkout}` map
- **WHEN** Project Binding renders
- **THEN** the surface SHALL report an invalid-pointer diagnostic naming the accepted shapes
- **AND** it SHALL NOT silently fall back to "no store declared"

<!--
Orthogonal intents (created 2027-01-01 Asia/Shanghai):
1. Rotate the pinned fixture proof requirement to the 2.5.0 positive line and 2.4.2 boundary.
2. Extend the skill-reference proof from Explore-only to the eight 2.5 workflow skills.

Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

## MODIFIED Requirements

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
  from apply instructions and malformed flow preset metadata SHALL report `change_error`
- **AND** the 2.5.0 executable SHALL prove the accepted payloads

#### Scenario: Positive identity is proven, not assumed

- **GIVEN** the pinned bins map names an installed npm alias for the 2.5.0 executable
- **WHEN** the fixture matrix runs
- **THEN** the executable's `--version` identity SHALL be asserted before contract assertions
- **AND** a bins-map entry pointing at another alias SHALL fail that identity assertion

### Requirement: Explore Skill References Fixture Proof

The pinned fixture matrix SHALL prove the OpenSpec 2.5 skill reference delivery as an executable fact: eight workflow skills write `references/` files with frontmatter digests, the CLI update plan reports missing reference files, and the 2.4.2 boundary lacks the new files.

#### Scenario: Project-scope init delivers the Explore references

- **GIVEN** an isolated HOME and the pinned OpenSpec 2.5.0 executable
- **WHEN** `openspec init <project> --tools claude --scope project` runs
- **THEN** `.agents/skills/openspec-explore/references/create-change.md` and
  `.agents/skills/openspec-explore/references/project-recovery.md` SHALL exist beside `SKILL.md`
- **AND** the installed `SKILL.md` frontmatter SHALL carry `metadata.references: "4855701395ca"`
- **AND** the reference files SHALL carry the conditional create-change and project-recovery
  instructions

#### Scenario: Eight workflow skills declare references on 2.5.0

- **GIVEN** the pinned OpenSpec 2.5.0 executable and an isolated HOME
- **WHEN** a project-scope init settles
- **THEN** apply, archive, bulk-archive, explore, propose, sync-specs, update-change, and verify-change SHALL each carry a `references/` directory and frontmatter digest
- **AND** continue-change, ff-change, new-change, onboard, and the router skill SHALL NOT declare new reference directories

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

#### Scenario: The 2.4.0 floor lacks the Explore references

- **GIVEN** the retained OpenSpec 2.4.2 boundary executable and an isolated HOME
- **WHEN** `openspec init <project> --tools claude --scope project` runs
- **THEN** the eight 2.5 workflow reference directories SHALL be absent except Explore's prior two files
- **AND** the installed `SKILL.md` frontmatter SHALL NOT carry the 2.5 `references` digests
- **AND** this absence SHALL establish the new reference delivery as a 2.5 fact, not a 2.4.2 baseline

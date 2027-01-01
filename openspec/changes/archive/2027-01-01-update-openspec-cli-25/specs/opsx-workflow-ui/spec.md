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
  from apply instructions and single-line malformed flow preset metadata SHALL report `change_error`
  (multi-line malformed preset metadata already reports `preset_unreadable` on 2.4.2)
- **AND** the 2.5.0 executable SHALL prove the accepted payloads

#### Scenario: Positive identity is proven, not assumed

- **GIVEN** the pinned bins map names an installed npm alias for the 2.5.0 executable
- **WHEN** the fixture matrix runs
- **THEN** the executable's `--version` identity SHALL be asserted before contract assertions
- **AND** a bins-map entry pointing at another alias SHALL fail that identity assertion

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

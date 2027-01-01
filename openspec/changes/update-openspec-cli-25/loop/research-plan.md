<!--
Orthogonal intents (created 2027-01-01 Asia/Shanghai):
1. Give every obligation a named owner and a mechanically checkable red/green point.
2. Serialize the window/pin identity first; keep fixture proofs and truth surfaces file-disjoint.
3. Record deliberate historical keeps so a mechanical sweep cannot erase provenance.

Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Research plan — OpenSpecUI 25 (OpenSpec CLI 2.5.0)

## Slices

### S1 — production window + registry baseline (serial, first)

- `packages/core/src/openspec-compat.ts`: `OPENSPECUI_TARGET_MAJOR = 25`; target series `'2.5'`;
  supported `['2.5']`; min/target/recommended `'2.5.0'`; next `'2.6.0'`; accepted/recommended range
  `>=2.5.0 <2.6.0`; tag pattern `v2.5.*`; comments updated; capabilities logic unchanged (all gated
  capabilities granted on target series only; non-admitted all false).
- `packages/core/src/agent-delivery-registry.ts`: `AgentCliSeries` `'2.5'`; provenance union adds
  `'2.4'`; `agentCliSeriesOrder` `'2.4'` 24, `'2.5'` 25; `parseOpenSpecCliSeries` admits `2.5.x`;
  comments/docs updated; inventory data from regenerated catalog.
- `packages/core/src/tool-init-state.ts`: `PINNED_AGENT_GENERATOR_VERSION = '2.5.0'`; cleanup fallback
  `replacementLabel` -> `'OpenSpec 2.5 Agent delivery'`; current-line comments; header.
- Mirrors: `scripts/diagnose-cli-runner.mjs` (`OPENSPEC_CLI_TARGET_SERIES = '2.5'` + comment),
  `scripts/setup-example.ts` (`'2.5'` + stale comment OpenSpecUI 17 -> 25),
  `scripts/diagnose-cli-runner.test.mjs` assertions.
- Tests: `openspec-compat.test.ts` (major 25, series 2.5, ranges, admitted samples 2.5.0, retired
  2.4.x blocked, next 2.6.0 blocked, prereleases), `agent-delivery-registry.test.ts` (admitted samples
  2.5.x, retired 2.4.x null/empty, provenance union '2.4'), `tool-init-state.test.ts` baselines/stamps
  to 2.5.0/`v2.5.0` and replacement label assertion; kernel tests admitted sample 2.4.2 -> 2.5.0 and
  retired samples stay.

Red point: before constants rotate, `openspec-compat.test.ts` expects major 25/ranges and fails; a
2.4.2 session would select the 2.5 inventory after registry rotation — demonstrate via focused test.
Green gate: focused `pnpm --filter @openspecui/core exec vitest run` on compat/registry/tool-init-state
files + `tsc` lanes.

### S2 — `trackingFiles` typed contract + installer catalog regeneration

- `packages/core/src/cli-contracts/workflow.ts`: `CliApplyInstructionsSuccessSchema` adds
  `trackingFiles: z.array(z.string())` (required for 2.5, with comment on deprecation of `tasks` and
  absent-when-empty rule: always array, empty when no tracking/no files; unreadable still listed).
  **Decision (fixed per v24 `asks` precedent)**: required is correct because the schema is
  admission-scoped (only admitted 2.5 sessions decode it). Update every hand-authored fixture that
  passes a synthetic success payload through it so the required member is present; this includes
  `packages/core/src/cli-contracts/workflow.test.ts` (all `CliApplyInstructionsSuccessSchema.parse`
  samples and the 1.13/1.14 verbatim payloads), `packages/core/src/opsx-kernel.test.ts` fake CLI
  output, `packages/core/src/opsx-types.test.ts` `baseApplyInstructions` + every spread sample,
  `packages/core/src/planning-cli-projection.test.ts` `readyProjectionValue`,
  `packages/server/src/router.test.ts` mock `readApplyInstructionsProjection` payloads,
  `packages/server/src/workflow-invocation-service.test.ts` `applyFixture`, and the
  `official-cli-v25-*` real-binary payloads. `CliApplyInstructionsSuccessSchema.parse` on old
  1.13/1.14 verbatim documents must add the member (the old document predates it; the fixture
  comment records the added member) or move to a negative assertion that a payload without it
  fails the 2.5 success schema. `requireCommandData` fails closed on decode failure.
- `packages/core/src/opsx-types.ts`: add `trackingFiles: z.array(z.string())` to
  `ApplyInstructionsInputSchema` and `ApplyInstructionsProjectionSchema`; header intents; `tasks`
  stays required with deprecation comment; `ApplyInstructionsSchema` transform spread keeps it.
- `packages/core/src/opsx-kernel.ts` `fetchApplyInstructions`: verify the explicit parse keeps
  `trackingFiles` (InputSchema includes it so spread `data` survives; projection schema includes it).
  Add kernel project fixture assertion.
- `packages/core/src/index.ts`: ensure exported type surface includes `trackingFiles` automatically via
  `ApplyInstructions`; no new named export unless needed.
- Regenerate `packages/core/src/installer-catalog-tools.ts` from `skills@1.11.0` via
  `scripts/capture-installer-catalog.mjs`; update script comment truth ("2.5"); goose/zencoder data
  change lands here with dated header/regenerated doc comment. Add explicit registry/tool-init tests
  asserting goose/zencoder facts: `INSTALLER_AGENT_FACTS.goose` universal/deliversToSharedGlobal true,
  `globalSkillsDir '.config/goose/skills'`; `zencoder` universal/shared `.agents/skills`;
  `INSTALLER_CATALOG_TOOLS` skillsDir `.agents`, globalSkillsDir null, detection `.agents/skills`;
  scope resolution returns shared-global for both; project install query returns `.agents` root.
- `packages/core/src/cli-contracts/workflow.test.ts` + `opsx-types.test.ts` + `planning-cli-projection.test.ts`:
  add trackingFiles decode/preservation/absent-on-older-signature tests (sample payloads updated with
  required field), deprecation note coverage.
- Optional UI: evaluate `apply-progress-notice` display of trackingFiles (probably NOT needed; if added,
  must be non-gating, absent-safe, and browser tests updated; prefer no UI change this line per report).

### S3 — fixture matrix + executable proofs

- Rename helper `packages/core/src/__tests__/official-cli-v25-fixtures.ts` from v24 helper:
  `PINNED_OPENSPEC_V25_VERSIONS = ['2.5.0']`, bins key `2.5.0` -> `openspec-cli-25`; remove floor
  runner/exports; header history.
- Rename 23 `official-cli-v24-*` suites to `official-cli-v25-*`, imports and literals to 2.5.0; remap
  v24-only floor proofs (Explore 2.4.0 floor tests, preset 2.4.0 floor test) — remove floor test cases
  or convert to 2.4.2 boundary only where the boundary actually lacks the 2.5-only feature.
- Replace `official-cli-v23-boundary-fixtures.test.ts` with `official-cli-v24-boundary-fixtures.test.ts`
  using `openspec-cli-24` (2.4.2): identity prints exactly 2.4.2; classify 2.4.2 unsupported under v25
  gate with range `>=2.5.0 <2.6.0`; 2.5-only observables absent on 2.4.2: `instructions apply --json`
  has no `trackingFiles` (`hasOwn` false), `preset_unreadable` malformed flow/JSON is `change_error`,
  eight skill reference directories absent / no `references` metadata (except Explore's old digest
  `ca4737a31c3c` exists — measure), goose/zencoder project init writes own folder `.goose/skills` /
  `.zencoder/skills` vs shared; `status`/`list` carry no 2.5 keys. Do not assert 2.4-era members
  vanished; only 2.5-only absence.
- New proofs:
  - Extend apply-readiness suite with `trackingFiles` single/glob/untracked/missing/unreadable cases
    (assert exact arrays and `empty` behavior; keep POSIX unreadable guard).
  - `official-cli-v25-skill-references-fixtures.test.ts`: project+global init writes reference files
    for all eight changed skills with expected digests/word counts optional (stable asserts: files
    exist, frontmatter `metadata.references` present for each of the eight; router unchanged digest);
    remove a references dir → update dry-run plan add rows (project + globalSkills) → settled update
    restores → next plan empty; boundary 2.4.2 lacks the eight reference dirs (except Explore old refs)
    / lacks new digests.
  - `official-cli-v25-preset-fixtures.test.ts`: add malformed flow/JSON preset metadata
    `preset_unreadable` on 2.5.0 vs `change_error` on 2.4.2; plain invalid no-preset stays
    `change_error`; symlinked openspec dir relative link resolves (POSIX+win32 junction if implementable,
    else POSIX guarded); preset add happy path unchanged.
  - `official-cli-v25-project-config-fixtures.test.ts` (new or existing project-config-failure suite):
    project-scope init writes `skillsScope: project` above first comment line and preserves example
    comments; 2.4.2 writes at end (boundary evidence).
  - goose/zencoder fixture proof (new `official-cli-v25-agent-delivery-fixtures.test.ts` additions or
    new file): 2.5.0 `init --tools goose|zencoder --scope project` writes shared `.agents` only (no
    own folder), global writes `.agents` shared root only; 2.4.2 boundary writes own folders; assert
    `.openspec-target` lists tool id; decode typed registry selection for 2.5.x.
- Typecheck lanes: update `tsconfig.workflow-contract-tests.json`, `tsconfig.agent-delivery-tests.json`,
  `tsconfig.default-store-tests.json`, `tsconfig.nested-spec-tests.json`; add all new suites in lanes.
- Pin guards: `scripts/prepare-openspec-reference.mjs` EXPECTED_COMMIT `7c853de78c51fc31a2728296f38eae754b9798d5`
  - header; `packages/core/src/upstream-contract-regression.test.ts` title/commit + new 2.5 contract
    source assertions (`trackingFiles` in shared.ts/instructions.ts, `@deprecated` on tasks, docs line);
    `packages/server/src/root-context-cold-start.integration.test.ts` commit + 2.5.0; W2 script commit +
    version `2.5.0`.
- Server/web fixture versions: rotate admitted session samples from `2.4.2` (or older admitted
  labels) to `2.5.0` across server/web tests as measured by grep; update `opsx-kernel-schemas-root`
  PINNED_BINS and `opsx-kernel-cli-projection` admitted samples; fix any test whose fixture payload
  lacks required `trackingFiles` for admitted 2.5 decode.

### S4 — truth surfaces, specs deltas, changeset, audit

- Spec deltas: `openspec-cli-integration` (CLI Discovery and Version Enforcement rotate to OpenSpecUI 25
  - 2.4 retired scenario; ADD/modify `OpenSpec 2.5 Typed Decode Surface` requirement with trackingFiles
    scenarios and deprecation), `opsx-config-center` (OpenSpecUI 24 Agent Delivery Inventory ->
    OpenSpecUI 25, goose/zencoder shared facts bullet), `projection-contract-truth` (Generator Evidence
    Follows Admitted CLI -> 2.5 / baseline 2.5.0; CLI-Owned Evidence Decoding trackingFiles scenario),
    `opsx-workflow-ui` (Pinned Workflow Fixtures Are Executable -> 2.5.0 positive, 2.4.2 boundary, no
    floor; Explore Skill References Fixture Proof -> 2.5.0 eight-skill reference proof wording or new
    requirement; Apply Tracking Evidence Surface note on trackingFiles evidence).
- Docs: AGENTS.md live pin + dated 2027-01-01 decision (OpenSpecUI 25, floor, trackingFiles, deprecated
  tasks, goose/zencoder catalog, fixture roles); CLAUDE.md current report pointer; READMEs version
  table/upgrade `@2.5`; packages/cli/README.md v25 scope; changeset major.
- Mechanical grep audit for `2.4`/`2.4.2`/`2.5.0`/`7c853de7`/`4f28a56a`/alias names with positive
  control; classify every hit.

## Red/green discipline

- S1 red: compat test expects major 25/ranges; registry test expects series '2.5' and 2.4 rejected.
- S2 red: decode a real 2.5.0 `instructions apply --json` payload before the schema change — today's
  explicit `ApplyInstructionsSchema` drops `trackingFiles` (projection output lacks it) and
  `CliApplyInstructionsSuccessSchema` keeps it only via passthrough (typed decode absent). Test fails
  before addition.
- S3 red: new trackingFiles fixture fails on old helper alias (expectPinnedVersion on 2.4.2 vs 2.5.0);
  skill-reference proof fails on 2.4.2; boundary tests fail before gate rotation.
- S4 red: grep finds stale current-line statements until rotated.

## Deliberate keeps (do not rotate)

- `references/openspec-2.4.1-report.md`, `references/openspec-2.4.2-report.md`, archived changes,
  CHANGELOG(s), lockfile versions for older retained aliases.
- Historical carry-forward aliases with readers: `openspec-cli-117`, `openspec-cli-116`,
  `openspec-cli-112`, `openspec-cli-14/15/16/18/110/111`, `openspec-cli-16`.
- Historical feature-introduction lines mentioning 2.4.x, and Original request strings.
- `openspec/changes/archive/**` and living specs untouched outside this change's deltas.

## Risks / open questions

1. Required `trackingFiles` on the CLI schema may break typecheck/tests of hand-authored 2.4-shaped
   payloads that decode the admitted schema; all such fixtures must be updated or classified
   (negative controls use failure schema/passthrough). Verify before locking required.
2. The generated `installer-catalog-tools.ts` goose row keeps `globalSkillsDir: '.config/goose/skills'`
   beside universal/shared facts; confirm `resolveToolSkillsScope` resolves shared-global first and
   that observation roots include the dedicated folder only if meaningful (upstream writes no `~/.goose`
   dir on global init per probe). Potential truth bug to fix or document.
3. Upstream 2.5.0 update plan path rows and word counts change across eight skills; existing v24
   fixtures asserting exact rows/behaviors must be re-measured (e.g., `official-cli-v24-update-plan`).
4. `openspec-cli-spawn-mode.test.ts` uses `openspec-cli-16` alias (1.6.0) for spawn path tests; leave.
5. No visual UI change planned; no HTML report unless UI changes.

<!--
Orthogonal intents (created 2026-12-23 Asia/Shanghai):
1. Give every obligation a mechanically checkable red/green point and a named local owner.
2. Keep the pin rotation first and file-disjoint from the fixture proof and truth-surface work.
3. Name the deliberate historical keeps so a mechanical sweep cannot delete provenance.

Original request (2026-12-23): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Research plan — 2.4.2 rotation

## Slices

### S1 — identity rotation (serial)

Rotate the pinned identity on every current surface:

- `packages/core/src/__tests__/official-cli-v24-fixtures.ts` (`PINNED_OPENSPEC_V24_VERSIONS = ['2.4.2']`,
  bins key `'2.4.2'`, header).
- `packages/core/src/tool-init-state.ts` `PINNED_AGENT_GENERATOR_VERSION = '2.4.2'` and header.
- `packages/core/src/official-cli-v24-*.test.ts` live pin headings/literals and
  `official-cli-v24-preset-fixtures.test.ts` `PINNED = '2.4.2'`; keep historical feature-introduction
  lines (for example "2.4.1 patch proof ... 2.4.0 floor" and Original request strings) as history.
- `packages/core/src/opsx-kernel-cli-projection.test.ts` admitted sample and types `'2.4.1'` -> `'2.4.2'`;
  `packages/core/src/opsx-kernel-schemas-root.fixtures.test.ts` `PINNED_BINS` key.
- `packages/core/src/upstream-contract-regression.test.ts` pin test title/commit constant;
  `scripts/prepare-openspec-reference.mjs` `EXPECTED_COMMIT`.
- `packages/server/src/root-context-cold-start.integration.test.ts`,
  `packages/web/scripts/w2-project-binding-playwright.ts` commit + version expectations.
- Server/web admitted-session fixture version samples `'2.4.1'` -> `'2.4.2'`; historical test intent
  lines that explicitly record 2.4.1 as a feature-introduction history stay.
- `packages/core/src/agent-delivery-registry.ts` current-line comment and
  `agent-delivery-registry.test.ts` admitted table; `openspec-compat.ts` prose comments only — never
  modify range/floor constants or `openspec-compat.test.ts` in-window parse samples.
- `AGENTS.md` live pin + dated decision; `references/openspec` gitlink already records `4f28a56a`.

Falsifiers:
- Before S1 constants rotate, any v24 fixture that calls `expectPinnedVersion` fails on exact
  identity against alias `2.4.2`; this is identity-red evidence, not a contract regression.
- After rotation, every v24 fixture prints the pinned identity; no assertion is relaxed.
- Mechanical full-repo sweep command:
  `grep -rIn -E '2\.4\.1|28818247|openspec-cli-24' packages scripts README.md README-zh.md AGENTS.md CLAUDE.md packages/cli/README.md openspec/specs references/ui-sdk-adoption.md --exclude-dir=node_modules --exclude=CHANGELOG.md --exclude=pnpm-lock.yaml | grep -v 'openspec/changes/archive'` (fixed-string alternative: `grep -rIn -F -e '2.4.1' -e '28818247' -e 'openspec-cli-24'`). Positive-control probe: `printf '2.4.1\n' | grep -E '2\.4\.1|28818247'` must match.
  Every remaining old hit must be classified as one of: floor/window facts, historical
  feature-introduction/provenance, in-window parse samples, or non-scope mentions. No live current-pin
  statement may remain `2.4.1`/`28818247`/`openspec-cli-24` alias unchanged except alias name constant
  (alias name stays `openspec-cli-24` by design; value changes).

### S2 — executable Explore-reference fixture proof (new file)

- Add the new fixture to `packages/core/tsconfig.workflow-contract-tests.json` and add the seven
  existing unlaned v24 fixtures (`lifecycle`, `parser-acceptance`, `preset`,
  `project-config-failure`, `scenario-step`, `unrecognized-delta-section`, `widened-decoders`) to
  the appropriate lane.
- Assert global-scope init initially writes both `$HOME/.agents/skills/openspec-explore/references/`
  files, not only the removal repair; assert canonical `.agents` files on both platforms and only
  branch symlink/copy behind `process.platform`.
- Add a 2.3.0 boundary proof only for what its fixture can execute: `preset add` is an unknown
  command and `update --dry-run --json` omits `asks`/`globalSkills`; do not claim an unimplemented
  preset-linked `status` member proof.
- Add mechanical fixture-boundary checks: no `as any`/`@ts-ignore`/`@ts-expect-error`/suppression
  comments in the new file, timestamped header present, and no widened timeout for fixture timing.
- Stale fixture comments: `official-cli-v24-update-reconcile-fixtures.test.ts:41` and
  `official-cli-v24-widened-decoders.test.ts:32` describe `openspec-cli-117` as "below-admitted
  boundary"; under v24 it is a historical carry-forward/pre-2.0 writer control while the boundary
  alias is `openspec-cli-2` (2.3.0) — clarify wording.
- Exact stale labels to classify or rotate: `opsx-kernel-status-warnings.test.ts:57,59` fake 1.17
  comments; `cli-validate-findings-router.test.ts:203` and
  `agent-update-plan-preview-router.test.ts:166` `1.17.0` negative samples (functional under v24 but
  above older boundary; classify or rotate to `2.3.0`); stale 1.17 test titles/comments at
  `change-diff-evidence-service.test.ts:104`, `cli-validate-findings-router.test.ts:133`,
  `agent-integrations-router.test.ts:163,273`, `agent-delivery-projection-service.test.ts:8,268,286`,
  `planning-cli-projection-service.test.ts:29`, `agent-update-plan-preview-router.test.ts:5`.
- Living specs retain historical-era 1.12/1.13/1.14 "admitted" statements in untouched requirements
  (`opsx-workflow-ui:12,34,401,615,784`, `openspec-cli-integration:292,306,495,524,560,573`);
  classify as deliberate historical-era keeps (not current-pin statements) or schedule a separate
  truth sweep. Record that classification in the audit.
- Report precision fixes folded: word counts attribute to generated SKILL.md; dependency sentence
  distinguishes direct `skills` from lockfile/transitive and website bumps; config-row JSON
  environment/sequence stated; `skill-installer.ts:128` reference path; skill@1.9.0/1.9.1/1.10.1
  catalog equality recorded; Owner release-confirmation gate precedes changeversion; pending
  ButtonGroup changeset co-versions next patch noted.

Create `packages/core/src/official-cli-v24-explore-reference-fixtures.test.ts` (new file only):

1. Project-scope `init --tools claude --scope project` on pinned 2.4.2 writes both
   `.agents/skills/openspec-explore/references/create-change.md` and `project-recovery.md`, and
   `SKILL.md` frontmatter carries `metadata.references: "ca4737a31c3c"`; assert content refers to the
   conditional create/recovery steps.
2. Remove `references/`; `update --dry-run --json` returns both `add` rows with `tool: "openspec"` and
   project-relative paths; dry-run leaves missing directory missing; a settled `update` restores both
   files and the following dry run has `changes: []`.
3. Global-scope init leaves project plan empty for those files; removing global references yields
   `globalSkills.write: "definite"` with both `~/.agents/skills/openspec-explore/references/...` rows
   `action: "add", edit: "clean"`.
4. The retained 2.4.0 floor `init --tools claude --scope project` lacks both reference files and the
   `metadata.references` field, proving 2.4.2-only behavior, not a 2.4.0 baseline.

Red point: before rotating the fixture helper constant (`PINNED_OPENSPEC_V24_VERSIONS`), the new
fixture's `expectPinnedVersion` rejects the still-2.4.1 alias; after S1 the fixture is green. Since
the behavior is new, the pre-change executable (2.4.1) lacks `references` in Explore install — record
the measured absence once as red evidence.

### S3 — truth surfaces, spec deltas, changeset

- `references/openspec-2.4.2-report.md` (done).
- Four spec deltas:
  - `openspec-cli-integration`: rotate pin literals in `CLI Discovery and Version Enforcement`
    (2.4.0/2.4.1/2.4.2 admitted; floor 2.4.0; pinned 2.4.2) and `OpenSpec 2.4 Typed Decode Surface`.
  - `opsx-config-center`: rotate `OpenSpecUI 24 Agent Delivery Inventory` baseline to `2.4.2` and say
    inventory unchanged across 2.4.0-2.4.2.
  - `projection-contract-truth`: repair `Generator Evidence Follows the Admitted CLI` to current 2.4
    line/baseline `2.4.2` and rotate `CLI-Owned Evidence Decoding` samples.
  - `opsx-workflow-ui`: repair fixture-proof requirements to the actual current matrix (pinned 2.4.2
    positive, 2.4.0 floor, 2.3.0 below-admitted boundary, named historical 1.16.1/1.17.0 carry-forward
    controls), rotate positive lines from stale 1.17.0/1.14.1 to 2.4.2, and add the Explore-reference
    fixture proof requirement.
- `AGENTS.md` dated decision + live pin/historical line; changeset
  `.changeset/openspec-cli-242-rotation.md` (`@openspecui/core: patch`, `openspecui: patch`).

## Deliberate keeps (do not rotate)

- `OPENSPEC_CLI_MIN_VERSION`, target/recommended minimums, accepted range and next-series constants
  (window facts).
- `openspec-compat.test.ts` in-window parse samples (`2.4.0`, `2.4.1`, `openspec 2.4.2`,
  `2.4.1-beta.2`) and prerelease classification examples.
- Original request / historical provenance lines that mention 2.4.1 as the previous pin or
  feature-introduction fact, including `references/openspec-2.4.1-report.md`, archived changes, and
  README historical feature statements.
- 2.4.0 floor / 2.3.0 boundary / 1.16.1/1.17.0 historical carry-forward fixture aliases: they serve retained
  floor/boundary/historical carry-forward control roles and must not be deleted.
- 2.4.1 mentions in `openspec/changes/archive/**`, `references/openspec-2.4.1-report.md`, changelogs.

## Risks

- A blanket replace would corrupt historical feature claims (2.4.1 introduced `globalSkills` and
  `skillsScope`), compatibility fixtures, and archived reports; therefore file-by-file classification
  and mechanical grep audit after edits.
- Stale living specs (`opsx-workflow-ui`, `projection-contract-truth`) could otherwise be re-read as
  current truth and conflict with new pin proof; S3 explicitly fixes them.
- The fixture matrix has 22 existing v24 suites; focused subset uses substring filters only, never
  quoted globs or `test --`.

## Round-A corrections (folded)

- **Header obligation**: every touched TS/TSX file (sources, tests, scripts, stories) receives a
  2026-12-23 dated header entry preserving existing Original request/history lines; no file edits
  without a header update. Falsifier: `git diff --name-only` list vs grep for 2026-12-23 in every
  changed `.ts`/`.tsx` file.
- **Explicit literal surfaces** (file:line list for S1):
  - `packages/core/src/tool-init-state.ts:74` baseline constant + header stale 1.17 prose at lines
    10-12 and 590-592 (`stable 1.17.x` / `1.10.x through 1.16.x`).
  - `packages/core/src/tool-init-state.test.ts:544` baseline assertion and every positive stamp
    (`v2.4.1` / `'2.4.1'` at lines 190, 205, 240, 258, 262, 279, 286, 305, 332, 354, 358, 375, 397,
    419, 432, 440, 504, 517, 523, 528, 544, 639, 657, 670, 796, 809, 885, 1121, 1137, 1151, 1156);
    keep retired samples (`1.17.0`, `1.16.1`, `2.3.0`) as below-admitted evidence.
  - `packages/core/src/openspec-compat.ts:54-57` current-pin prose (pinned v2.4.2; floor 2.4.0
    stays), and `packages/core/src/openspec-compat.test.ts:81,220` in-window parse samples stay
    deliberately (2.4.0/2.4.1/openspec 2.4.2/2.4.1-beta.2).
  - `packages/core/src/agent-delivery-registry.test.ts:1073` admitted `['2.4.1','2.4']` sample
    rotates to `['2.4.2','2.4']`; `packages/core/src/agent-delivery-registry.ts:3,7,10,235,282-283`
    stale 1.17 current-line comments corrected to 2.4 (series constants remain '2.4').
  - `packages/core/src/opsx-kernel-cli-projection.test.ts:552-553,568,739,796,853,939,958,968,996,
    1008,1110,1146,1182,1230,1256` admitted sample/type `'2.4.1'` -> `'2.4.2'`; `2.3.0` stays
    boundary.
  - `packages/web/src/routes/config-agents.test.tsx:406` generatedByVersion fixture sample rotates
    to `'2.4.2'` (positive current-line sample); older `1.6.0` stays historical.
  - `packages/web/scripts/w2-project-binding-playwright.ts:58,150`, server cold-start commit/version
    assertions, and explicit server admitted-session samples rotate to `2.4.2`:
    `agent-delivery-projection-service.test.ts:55,556,569`,
    `agent-delivery-projection-service.settlement.test.ts:251`,
    `agent-integrations-router.test.ts:115,275`,
    `agent-update-plan-preview-router.test.ts:118,135,145`,
    `change-diff-evidence-service.test.ts:111,148,219,231,238,252,277,299`,
    `cli-validate-findings-router.test.ts:134,169,182`, `root-context-cold-start.integration.test.ts:281,286`,
    `router.test.ts:3224`, `tool-subscription-router.test.ts:206`. Explicit web admitted-session samples:
    `archived-validation-evidence.test.tsx:56,120`, `change-diff-evidence.test.tsx:57,123,273`,
    `cli-health-gate.test.tsx:151,161`, `validation-findings-evidence.test.tsx:60,136`,
    `change-view.test.tsx:1060`, `config-agents.test.tsx:406`. `cli-health-gate.test.tsx` also has
    historical v17 comments at lines 29-33/timeout in header (keep as history) while lines 151/161 are
    live current samples and MUST rotate.
    `packages/server/src/planning-cli-projection-service.test.ts:946` fake CLI version `2.3.0` is
    below-admitted under v24 and silently falls back to serial status; rotate its fake version to
    `2.4.2` and assert batch `status --all` invocation.
  - `packages/core/src/opsx-kernel-status-warnings.test.ts:127` fake CLI `1.17.0` is below-admitted
    under v24; rotate to `2.4.2` and assert the batch path actually uses `status --all`.
  - `packages/core/src/cli-contracts/workflow.test.ts:343,1094` stale 1.17 comments (and header)
    corrected.
  - `scripts/capture-installer-catalog.mjs:18` reads `skills@1.9.0`; rotate to the pinned
    dependency `skills@1.10.1` and record measured byte-equal 1.9.0/1.9.1/1.10.1 catalog output (no
    generated catalog change).
  - `CLAUDE.md:124` current-report pointer still `references/openspec-1.16.0-report.md`; rotate to
    `references/openspec-2.4.2-report.md` and move the older list to historical. Root `README.md:119`
    / `README-zh.md:106` upgrade command still `@2.3`; rotate to `@2.4` (and confirm
    `packages/cli/README.md` stays in sync per release README law).
  - `AGENTS.md:502` live pin -> `v2.4.2`/`4f28a56a`; add dated 2026-12-23 architecture decision;
    `openspec/specs/**` current pin/baseline statements rotate in deltas.
- **Explore fixture constraints**: with default HOME a pristine project dry-run has one config row
  before removing references; after removal it has the two Explore `add` rows plus the config row
  (measured action `update`, path `~/.config/openspec/config.json`). Under `pinnedFixtureEnv`,
  `XDG_CONFIG_HOME` makes the config path absolute and the action may be `add` or `update`; assert
  the two Explore reference rows by filtering or settle first, accepting both config-row forms
  rather than exact three-row equality. Normalize path separators; assert canonical `.agents`
  reference files on both platforms and assert symlink vs copy only behind `process.platform`
  (win32 copies at project scope, upstream `references/openspec/src/core/skill-installer.ts:128`);
  keep `pinnedFixtureEnv` HOME/USERPROFILE/XDG isolation.
- **Dependency provenance**: rotate `scripts/capture-installer-catalog.mjs` skills path to
  `skills@1.10.1` and record measured byte-equal 1.9.0/1.9.1/1.10.1 catalogs (no data change).
- **Strict validation**: three overlong requirement bodies shortened so
  `validate update-openspec-cli-242 --strict` exits 0 before archiving.
- **Residual stale comments/titles**: rotate/classify explicitly: `tool-init-state.test.ts:102` example `v2.4.1` -> `v2.4.2`; `tool-init-state.test.ts:605` "admitted session is 2.3" -> 2.4; `root-context-cold-start.integration.test.ts:185` suite title `1.17` -> `2.4`; `opsx-kernel-cli-projection.test.ts:553` "OpenSpecUI 23 session" -> OpenSpecUI 24 (and its retired `1.17.0` comment -> `2.3.0` boundary); `agent-delivery-registry.ts:235` "2.4.0 or 2.4.1" -> "2.4 line"; `tool-init-state.ts` header lines 10-12 and 590-592 current-line 1.17 -> 2.4; `agent-delivery-registry.ts:3,7,10,282-283` stale 1.17 header/comment -> 2.4; `tool-init-state.test.ts` header stale 1.17 -> 2.4; server test headers/comments admitted 1.17 labels -> 2.4/24; `workflow.test.ts:64,68,343,1094` current comments -> 2.4/24; `settings.tsx:29,376` v17 window comment -> v24.
- **Additional stale-truth findings from local audit**: `packages/server/src/agent-delivery-projection-service.test.ts`
  header/comment admits 1.17; `packages/server/src/agent-update-plan-preview-router.test.ts`,
  `agent-integrations-router.test.ts`, `cli-validate-findings-router.test.ts`,
  `change-diff-evidence-service.test.ts`, `router.test.ts`, `tool-subscription-router.test.ts`
  have stale 1.17 admitted labels; `packages/web/src/components/cli-health-gate.test.tsx` header
  mentions v17 history only (keep historical); 7 v24 fixture files are absent from typecheck lanes
  (`official-cli-v24-lifecycle`, `parser-acceptance`, `preset`, `project-config-failure`,
  `scenario-step`, `unrecognized-delta-section`, `widened-decoders`) — add them to the appropriate
  `packages/core/tsconfig.*-tests.json` lane so typed-test-evidence covers them.

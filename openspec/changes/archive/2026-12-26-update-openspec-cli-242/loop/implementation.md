<!--
Orthogonal intents (created 2026-12-23 Asia/Shanghai):
1. Keep implementation evidence synchronized with actual commands and results.
2. Record review rounds, corrections, and delivery/release facts as they occur.

Original request (2026-12-23): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Implementation log — update-openspec-cli-242

## 2026-12-23 — Detection and P1 baseline

- Detection: local `references/openspec` pin `v2.4.1` (`28818247`) vs upstream latest stable `v2.4.2`
  (`4f28a56a`); npm `@fission-ai/openspec` latest `2.4.2`; `openspecui` latest `24.0.2`; remote main
  at `30d1633b` with no existing 2.4.2 follow-up.
- Classification: in-window patch rotation for `>=2.4.0 <2.5.0`; `src/index.ts` and
  `docs/agent-contract.md` byte-identical; only `src/core/templates/workflows/explore.ts` changed in
  `src/` (+60/-252). Zero production projection changes expected.
- P1 worktree `target/openspec-cli-242`, alias + minimal lockfile patch + submodule gitlink committed
  as `ecc01dc8`; `pnpm install --frozen-lockfile --ignore-scripts` passed; installed alias reports
  `2.4.2`.
- Measured 2.4.2 executable behavior in isolated HOME: project and global init write
  `openspec-explore/references/create-change.md` and `project-recovery.md`; removing references yields
  project-plan add rows and global `globalSkills` add/clean rows; settled update restores and next
  dry-run plan is empty; 2.4.0 floor does not emit the reference files or metadata.

## Round-A review and planning corrections

- Round-A research + Codex channels reviewed the P2/P3 artifacts. Codex returned NEEDS_CHANGES 6/10: classification and measured upstream evidence confirmed; blockers were (1) this planning change failed pinned `validate --strict` on three >500-character MODIFIED requirement bodies, (2) the literal-rotation inventory omitted concrete surfaces (`tool-init-state.test.ts` baseline assertion, `openspec-compat.ts` current-pin comments, `agent-delivery-registry.test.ts` admitted sample, `web config-agents.test.tsx` generated-by sample), and (3) the plan did not explicitly encode the repository's timestamped header obligation for every changed TS/TSX file.
- Corrections folded before implementation: the three requirement bodies were shortened below 500 characters and `validate update-openspec-cli-242 --strict` now exits 0; the plan enumerates the missed pin surfaces and the header obligation; the Explore-reference fixture is specified for pristine-project extra config rows and Windows copy-vs-link behavior; `capture-installer-catalog.mjs` records the `skills@1.9.0 -> 1.10.1` dependency-path decision with byte-equal measured catalogs; report wording preserves the Owner acceptance boundary.
- Additional live gaps confirmed by local inspection and folded into the implementation checklist: stale `1.17`/`1.16` current-line comments in `tool-init-state.ts`, `agent-delivery-registry.ts`, `tool-init-state.test.ts`; stale fake-CLI admitted versions in `opsx-kernel-status-warnings.test.ts` (1.17.0) and `planning-cli-projection-service.test.ts` (2.3.0) that silently fall back to serial status transport; root README upgrade command still `@2.3`; `CLAUDE.md` current-report pointer still 1.16.0; 7 v24 fixture files absent from any typecheck lane.

## P3 — dual-channel review record

- Codex channel (herdr `codex-reviewer-242`, `gpt-6.1-sol` xhigh via `aiweb` provider; `aiweb-local`
  127.0.0.1:18900 was down): Round-A NEEDS_CHANGES 6/10; Round-B v1 NEEDS_CHANGES 7/10; Round-B v2
  APPROVE 8/10; Round-B v3 APPROVE 9/10 at `90859d55`.
- Research channel: independent review returned after Round-B approval; its P1 truthful-spec
  findings (`2.3.0` boundary `status` evidence overclaim; config inventory arithmetic) and report/
  plan precision items were folded at `90859d55` and confirmed by Codex v3.
- Planning baseline commits: `eef612e3` (initial plan + report), `148fad6b`/`feadab4c` (Round-A
  fold), `951efc2a` (Round-B fold), `90859d55` (research-channel fold).

## P4 — implementation (2026-12-23, commit `cae3ecca`)

- Identity rotation executed across the planned surfaces: fixture helper (`2.4.2`), generator
  baseline (`2.4.2`), 22 v24 fixture headers/samples, kernel fixtures, server/web admitted-session
  samples, cold-start/w2 commit `4f28a56a…`, `EXPECTED_COMMIT`, docs (`README` upgrade `@2.4`,
  `CLAUDE.md` current report, package README), `AGENTS.md` decision + live pin, changeset.
- New `official-cli-v24-explore-reference-fixtures.test.ts` (3 tests): project init writes both
  reference files + `metadata.references: "ca4737a31c3c"`; missing references produce exact project
  `add` rows and global `globalSkills` `add/clean` rows, dry-run non-writing, settled update
  restores, next plan empty; 2.4.0 floor lacks both. No `as any`/suppression/timeout inflation.
- Added 8 fixture suites (new Explore + 7 previously unlaned) to
  `tsconfig.workflow-contract-tests.json`; exposing real type gaps in those unchecked files, fixed
  properly (success schemas for lifecycle apply/show; `ExecFileException` callback type; nullable
  name check) without assertions/suppression. `tsc -p tsconfig.workflow-contract-tests.json` clean.
- Server `opsx-status-list` and `planning-cli-projection-service` fakes now log argv and assert
  exactly one `status --all` invocation.
- Focused evidence: all 23 `official-cli-v24-*` suites (80 tests, including the 3 new Explore
  tests) plus `opsx-kernel-schemas-root.fixtures.test.ts` (1) passed (24 files / 81 tests);
  openspec-compat 10, registry 74, kernel cli projection 18, status warnings 3, schemas root 1,
  upstream regression 8, link-tree 7 passed (121). Server changed suite
  `change-diff-evidence-service` 9/9, `cli-validate-findings-router` 4/4,
  `agent-update-plan-preview-router` 4/4, `planning-cli-projection-service` 3/3 (status-warnings
  subset), `agent-integrations-router` 9/9 when run alone; web changed test files
  `git diff --name-only origin/main...HEAD -- packages/web | grep -E 'test\.tsx?$'` = 6 files
  (archived-validation-evidence, change-diff-evidence, cli-health-gate, validation-findings-evidence,
  change-view, config-agents) run via `pnpm --filter @openspecui/web exec vitest run <six files>` =
  74 passed (74/74, 6 files), then after the Round-C fold the three Evidence suites 34/34;
  `prepare-openspec-reference.mjs` built 2.4.2 dist and `check-openspec-reference.mjs` OK;
  `openspec validate update-openspec-cli-242 --strict` valid true with no issues.
- Environment baseline recorded: this macOS 27.2 runner's `@parcel/watcher` 2.5.1 delivers zero
  native events for created dirs/files (standalone probe and `/tmp` probe), so watcher-dependent
  tests (`tool-init-state` staged emission, `reactive-fs.test.ts` 5 timeouts,
  `agent-delivery-projection-service` settlement/retains tests) fail identically on untouched
  `origin/main`; not caused by this rotation and no timeout was widened. Same tests' non-watcher
  paths and all CLI-owned fixture proofs pass.
- Mechanical audit (positive control verified `printf '2.4.1\n' | grep -E '2\.4\.1|28818247'`):
  Tracked-repo scope excluding this active change directory and CHANGELOG/lock/submodule:
  `git grep -nI -E '2\.4\.1|28818247|openspec-cli-117' -- . ':!openspec/changes/archive'
':!openspec/changes/update-openspec-cli-242' ':!**/CHANGELOG.md' ':!pnpm-lock.yaml'
':!references/openspec'` yields **94 hits**. Of those, 35 are historical reports
  (`references/openspec-2.4.1-report.md` 23, `openspec-2.4.2-report.md` 10 provenance
  mentions, `openspec-1.17.0-report.md` 2), and the remaining **59 hits** cover all
  production/test surfaces, root/package READMEs, AGENTS.md/CLAUDE.md, scripts, and living
  specs — every one classified below. (The active change directory's own hits are
  self-referential audit/provenance text and are excluded from the stable count. The code-only
  scope `packages scripts openspec/specs` excluding CHANGELOG yields 51; adding root
  `README.md`, `README-zh.md`, `AGENTS.md`, `CLAUDE.md` yields 59.)
  - **Current pin/identity surfaces (all rotated to 2.4.2)**: `packages/core/package.json:264`
    alias `openspec-cli-24` value `2.4.2`, `official-cli-v24-fixtures.ts` `['2.4.2']` + bins key,
    `PINNED_AGENT_GENERATOR_VERSION = '2.4.2'`, `prepare-openspec-reference.mjs` `EXPECTED_COMMIT`,
    `root-context-cold-start` + w2 `4f28a56a`, fixture samples `2.4.2`; in-window parse samples
    `openspec-compat.test.ts:81,220` (`2.4.1`, `2.4.1-beta.2`) stay deliberately.
  - **Live current-line comments rotated in the P4 follow-up commits** (no production behavior
    change): `tool-init-state.ts` header/registry/model prose, `agent-delivery-registry.ts`
    registry header + `AgentProvenanceCliSeries` prose + installer-catalog comment,
    `agent-delivery-projection-service.ts` admitted series comments, `agent-command-content.ts`
    generator comment, `cli-contracts/index.ts` header, `tool-config.ts` header,
    `config-agents.tsx` + `agent-integrations-command-dialog.tsx` + `router.ts` admitted-line
    comments, `prepare-openspec-reference.mjs` header, web Evidence components
    (`archived-validation-evidence.tsx`, `validation-findings-evidence.tsx`,
    `change-diff-evidence.tsx`), `settings.tsx` install-label comment,
    `tool-init-state.test.ts`/`agent-delivery-registry.test.ts`/`agent-delivery-projection-service.test.ts`/
    `change-diff-evidence.test.tsx` test titles/comments.
    `replacementLabel` fallback rotated to `OpenSpec 2.4 Agent delivery` and asserted in
    `tool-init-state.test.ts`; this output-value rotation (with `PINNED_AGENT_GENERATOR_VERSION`)
    is documented in the report/changeset/AGENTS/implementation.
  - **Historical provenance / Original request / feature-introduction lines (keep)**:
    `AGENTS.md` (v17/v23 records, 2026-12-13 v24.1 old decision, live-pin historical list),
    `CLAUDE.md:124` historical report list, `README*.md` + `packages/cli/README.md` (2.4.1
    introduced `globalSkills`; READMEs now also state upstream added no tools across
    2.4.0–2.4.2), `prepare-openspec-reference.mjs:50`, `w2-project-binding-playwright.ts:39-40`,
    `root-context-cold-start.integration.test.ts:31-32`, `tool-init-state.test.ts` history lines,
    `openspec-compat.ts` Original request, `agent-delivery-registry.ts` history lines,
    `official-cli-v24-*` and web test headers.
  - **Fixture negative controls / retired aliases (keep)**: `packages/core/package.json:259`
    `openspec-cli-117` (1.17.0 historical control), `widen-decoders:38` + `update-reconcile:47`
    pre-2.0 writer controls, `official-cli-v23-boundary-fixtures.test.ts` header/title,
    `official-cli-v24-*` boundary mentions.
  - **Living specs (archive-pending stale baseline requirements, NOT deliberate keeps)**: the untouched
    living files still carry 2.4.1/pinned-baseline (and older-era 1.17.0/1.16.1) text in requirements that
    this change's MODIFIED deltas rewrite on archive: `openspec/specs/openspec-cli-integration/spec.md:188-191,1078,1125`
    (`CLI Discovery and Version Enforcement` + `OpenSpec 2.4 Typed Decode Surface`),
    `openspec/specs/projection-contract-truth/spec.md:192,213` (`Generator Evidence Follows the Admitted CLI` +
    `CLI-Owned Evidence Decoding`), `openspec/specs/opsx-config-center/spec.md:366` (`OpenSpecUI 24 Agent
Delivery Inventory`), and `openspec/specs/opsx-workflow-ui/spec.md:495-522,803-935` (`Pinned Workflow
Fixtures Are Executable` and the 1.16.1-era fixture-proof requirements). Every modified delta requirement
    preserves all inherited scenario titles (verified 22/22, 7/7, 3/3, 1/1, 2/2, 25/25, 4/4, 4/4, 3/3,
    3/3, 4/4) and rewrites the baseline to 2.4.2 when the archive PR applies them. The archive PR is the
    point where the living specs stop saying 2.4.1/1.17.0.
  - **Reports (not product surfaces)**: the 35 historical-report hits above are provenance
    and evidence history.
    No live current-pin statement remains at 2.4.1/28818247 outside the archive-pending living specs;
    alias `openspec-cli-24` value is 2.4.2, and the four MODIFIED deltas carry the 2.4.2 replacement text.
- Chronology: P4 main implementation `cae3ecca`; strengthened Explore content assertion `d00c9f5e`;
  install-label comment `31954f9f`; audit-count correction `6f58a07a`; Round-C folding at `824710c8`
  (live 1.15/2.3 comment rotation, Explore win32 copy branch assertion, global SKILL digest/content
  assertions, README 2.4.0–2.4.2 wording, CP1 checkboxes, audit category split); audit-count
  stability `7289ba31`; Round-C v2 folding (replacementLabel output-value disclosure + assertion,
  remaining live comments in agent-delivery-projection-service/prepare-openspec-reference/
  config-agents/tool-config/agent-integrations-command-dialog/router/v23 boundary, living-spec
  classification as archive-pending stale baseline, chronology/audit count/registry wording).
- Round-C Codex review: v1 at `6f58a07a` NEEDS_CHANGES 8/10 (4 P1: remaining live 1.15/2.3
  comments; audit count/classification mismatch; missing win32 branch in Explore fixture; audit
  scope missing production/test surfaces; + 4 P2). Folded at `824710c8`/`7289ba31`. v2 at
  `7289ba31` NEEDS_CHANGES 8/10: (a) "zero production projection changes" understated the exported
  cleanup `replacementLabel` fallback and generator baseline value changes; (b) remaining live
  1.15/1.9/2.3 comments in agent-delivery-projection-service, prepare-openspec-reference,
  config-agents, tool-config, agent-integrations-command-dialog, router; (c) living-spec
  classification called archive-pending stale baselines "historical keeps"; plus P2s (chronology,
  narrow audit count, v23 boundary comment, registry enumeration). Folded at `69c8de77`. v3 at
  `69c8de77` NEEDS_CHANGES 9/10: P1 stale audit counts (94 total / 35 reports / 59 remaining =
  51 code-only + 8 root docs) and P1 changed `packages/server/src/router.ts` lacking a
  timestamped 2026-12-23 header entry; P2 report wording ("one production output value" vs two).
  Folded in the Round-C v4 commit `4d560a15`; v4 at `4d560a15` APPROVE 10/10 (audit counts
  reproducible, router header law, report wording, strict validation 1 passed / 0 failed; no
  actionable P0/P1/P2).
- Research channel Round-C review returned after the Codex approval, at `af4e1e00`:
  NEEDS_CHANGES 8/10 (no P0). P1s: (1) CP1/CP3/implementation audit wording claimed no live
  current-pin statement remains while the archive-pending living specs still carry 2.4.1/1.17.0
  and called every hit a deliberate keep; (2) nine v24 fixture top intent headers still described
  the v14/2.3 line or a wrong 1.13.2 boundary fact; (3) the web focused-suite record said 76/76
  (7 files) while the diff has six changed web test files yielding 74/74. P2s: running-total
  arithmetic (121 not 120), README/README-zh header timestamps, stale 1.12-line comments in
  `router.ts` and `cli-contracts/executor.ts`, intake non-goal wording, report suite count 22 vs
  23, and 120_000 timeouts in the new Explore fixture (measured ~1.2 s each, lowered to 60_000).
  All folded in the research-Round-C commit: audit wording now classifies living specs as
  archive-pending stale baselines (not deliberate keeps) and states the archive PR applies the
  rewrite; the nine fixture headers (update-plan, parser-acceptance, unrecognized-delta-section,
  batch-status, default-store, nested-change, nested-spec, show, task-reading) plus the
  project-config-failure carry-forward line and the historical 1.16.1 carry-forward helper
  comments cite the admitted 2.4 line / 2.3.0 boundary correctly; web record is 74/74 (6 files)
  with exact command; arithmetic 121; README headers 2026-12-23 with history entries; executor and
  router comments cite the admitted 2.4 line; intake non-goal distinguishes output-value constants
  from logic; report says 23 suites; Explore timeouts 60_000.

- Round-C v5/v6 follow-up: Codex v5 at `334f04c9` NEEDS_CHANGES 8/10 (3 P1: update-plan header
  falsely attributed the note-code widening to 2.4; batch-status claimed a nonexistent 1.13.2
  control suite; project-config-failure stated an incoherent "pre-2.0 ... measured on 2.4.2"
  control; P2: CP4 count 63 vs 64) and research channel re-review at `334f04c9` NEEDS_CHANGES
  9/10 on the same three attributions plus count/bookkeeping. All folded at `e393b84a`: update-plan
  attributes the widening and machine-level rows to 2.3 with 2.4 carrying them unchanged;
  batch-status names `openspec-cli-2` (2.3.0) in `official-cli-v23-boundary-fixtures.test.ts` as
  the below-admitted control and says 1.13.2 is historical provenance only; project-config-failure
  states both 2.4.2 and the retained 1.16.1 executable answer `invalid_store_pointer` without init
  (Codex independently reprobed that exact state); CP4 count updated to 64 and the Round-C
  disposition recorded. Codex v6 at `e393b84a`: APPROVE 10/10 (no actionable P0/P1/P2; focused
  fixture suites 8/8; format clean; strict valid; audit 94/35/59; all 64 headers dated).
- Research channel final Round-C re-review at `7000d374` (fold verified at `e393b84a`): APPROVE
  9/10; all four v5 findings folded and independently reproduced; non-blocking pre-existing P2
  note recorded out of scope: upstream `UpdatePlanNoteCode` grew from 3 codes at v2.0.0 to six at
  v2.1.0 (commit `ee9038a0`), while the repo's pre-existing `2.3.0` report and `workflow.ts:768`
  comment call it a 2.3 widening; this rotation keeps the repo's existing attribution and leaves a
  separate living-spec/comment truth sweep out of scope.

## P5 — CI Windows gate correction (2026-12-23)

- Implementation PR #353 opened at head `25c30793`. Fast Gate/Changeset/CI Scope green; the
  Windows Portability Gate failed on exactly one test, 976 passed / 6 skipped:
  `official-cli-v24-update-plan-fixtures.test.ts` expected `.claude/skills/openspec-explore/SKILL.md`
  as the single win32 `add` row. Upstream 2.4.2 adds the two Explore reference files, and
  `shared-skill-install.ts` on win32 copies each file of the skill folder instead of linking the
  folder, so the real win32 plan carries three rows: `references/create-change.md`,
  `references/project-recovery.md`, `SKILL.md`. POSIX remains one folder-link row.
- Fix: assert the complete per-platform `add` row array (win32 three paths, POSIX one path),
  preserving the existing localeCompare sort check. Local pinned 2.4.2 fixture passes (1/1);
  Prettier clean. This is a fixture-truth correction for a 2.4.2-introduced file set, not a timeout
  or assertion relaxation. Windows gate typecheck/build/smoke steps had been skipped after the test
  step failed and re-run on the pushed fix.

### 2026-12-26 — Delivery and release evidence

- **Rotation PR #353** merged `2026-12-26T02:19:47Z` as `1c6a817f` (head `c6fd1f41`). All required
  checks green on run `51278764219`: Changeset Gate, CI Scope, Fast Gate, Browser Gate +
  `@openspecui/web`/`xterm-input-panel` shards, and Windows Portability Gate. That Windows run first
  failed one web unit test (`change-diff-evidence.test.tsx` row-chip, 1 failed / 1288 passed) after
  a 14-minute test step; classified as a timing flake — five consecutive local runs passed 10/10
  and the zero-change `gh run rerun --failed` passed; no timeout was changed. Earlier runs: the
  first Windows failure was the real win32 `update-plan` fixture truth issue fixed at `b9bf2e3d`.
- **Archive PR #354** merged `2026-12-26T02:22:48Z` as `9b712383`; post-archive `validate --specs`
  = 20 passed / 0 failed (pre-existing placeholder-Purpose strict warnings remain). The archive
  applied `+1 added, ~13 modified` across four capabilities and rotated the living specs to 2.4.2
  (the only remaining `2.4.1` text is the in-window admission list).
- **Release PR #355** merged `2026-12-26T02:24:25Z` as `8d0d3533`; the release workflow
  `51883607942` completed success. Both pending changesets (`.changeset/adopt-ui-sdk-button-group.md`
  and `.changeset/openspec-cli-242-rotation.md`) were co-versioned by the fixed group into 24.0.3.
- Environment incident during the session: the host briefly hit zero free disk (~117 MB) and the
  transient `ENOSPC` interrupted one tool call; it recovered to ~45 GB free before final merge and
  release, with no repository impact.

Four independent release facts, each verified separately:

| Fact           | Value                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------- |
| Main head      | `8d0d3533` (version PR #355 merge; version commit `ef3cd5be`)                                |
| Remote tags    | `openspecui@24.0.3`, `@openspecui/{core,server,web,search}@24.0.3`, all peeled to `8d0d3533` |
| GitHub Release | `openspecui@24.0.3`, not draft, not prerelease, published `2026-12-26T02:31:12Z`             |
| npm            | `latest` = `24.0.3` for all five packages; each `@24.0.3` manifest resolves                  |

The submodule gitlink is unchanged at `4f28a56a` (v2.4.2) in the version commit `ef3cd5be` and on
`main` at `8d0d3533`.

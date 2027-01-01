<!--
Orthogonal intents (created 2027-01-01 Asia/Shanghai):
1. Keep implementation evidence synchronized with actual commands and results.
2. Record review rounds, corrections, and delivery/release facts as they occur.

Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Implementation log — update-openspec-cli-25

## 2027-01-01 — P0/P1 detection and pin baseline

- Detection: remote main `1e0d0d7b` (clean), latest archive `2026-12-26-update-openspec-cli-242`,
  no existing v2.5.0 follow-up; submodule pin v2.4.2 (`4f28a56a`) vs upstream latest stable v2.5.0
  (`7c853de7`, annotated tag object `a36ec721`); npm latest 2.5.0.
- Classification: new minor line admitted as new major OpenSpecUI 25 (`>=2.5.0 <2.6.0`); command
  surface `src/index.ts` byte-identical; `docs/agent-contract.md` 1-line change (`trackingFiles`,
  `tasks` deprecated); 21 commits, 101 files +3688/-2447, src 18 files +837/-832.
- P1 worktree `target/openspec-cli-25`; commit `79aaf547` adds `openspec-cli-25` (npm 2.5.0),
  minimal lockfile patch (openspec/skills/ora/tar/string-width entries), gitlink v2.5.0. Frozen
  install passed; alias prints 2.5.0 (2.4.2/2.4.0 aliases retained). P2 report committed as
  `2f4398a2` (`references/openspec-2.5.0-report.md`).
- Measured probes: trackingFiles single/glob/untracked/missing/unreadable; preset_unreadable on
  malformed flow/JSON vs 2.4.2 change_error; config placement; skills@1.11.0 catalog change
  goose/zencoder; 2.5.0 vs 2.4.2 delivery probes.

## P3 — planning and review

- Dual-channel review: the ZCode research/reviewer child-agent channel could not start because the
  local provider gateway (127.0.0.1:18899/18900) was down (`ECONNREFUSED 18899`); Codex via
  `herdr` (`aiweb` provider, `gpt-6.1-sol` high, workspace `w9Q`) was the working independent
  channel. The missing second channel is recorded as an environment limitation.
- Codex Round-A (`/tmp/round-a-review-25.md`): **6.5/10**, NO-GO until P1 fixes. Five P1
  (config `skillsScope` placement/CRLF evidence, default-core 7 skills/19 refs vs custom-profile
  eight workflows, Apply Tracking requirement >500 chars, config-center stale admitted line/title,
  server/web per-file version classification) and the P2 checklist (hand-authored fixture list,
  typecheck lanes, explicit alias deletions, goose observation-root decision, 1.6 integration
  keeps, living-spec classification, unreplayed probes) folded in `584a9aac`; deltas revalidated
  strict.
- Codex Round-B (`/tmp/round-b-review-25.md`): **8.8/10**, **APPROVE Round-B 进入实现** with no
  P0/P1; P2/P3 recompute requests (report P4 default-core wording, CRLF fixture shape, S1 red
  wording, living-spec scan date exclusion, owner-map wording, suite old name, probe replay
  provenance, 240 importer specifier) folded in the follow-up docs commit; strict
  `validate update-openspec-cli-25 --strict` exits 0.

## P4 — slice implementation (2027-01-01)

- S1 (`0a18b8da`): `openspec-compat.ts` rotates to major 25, series `'2.5'`,
  `>=2.5.0 <2.6.0`, floor/target/recommended `2.5.0`, next `2.6.0`, tag `v2.5.*`;
  `agent-delivery-registry.ts` series `'2.5'`, provenance `'2.4'`, order 25, parse only 2.5.x;
  `tool-init-state.ts` `PINNED_AGENT_GENERATOR_VERSION='2.5.0'`, cleanup fallback
  `'OpenSpec 2.5 Agent delivery'`; mirrors (`scripts/diagnose-cli-runner.mjs`,
  `scripts/setup-example.ts`, `scripts/diagnose-cli-runner.test.mjs`) rotate to `'2.5'`.
  Focused tests: compat 10, registry 76, tool-init-state 32 + mirror 3 passed.
- S2 (`0a18b8da`): `CliApplyInstructionsSuccessSchema` requires `trackingFiles: z.array(z.string())`;
  `ApplyInstructionsInputSchema`/`ApplyInstructionsProjectionSchema` carry it (kernel explicit
  rebuild preserved by the shared schema); `tasks` remains required with the deprecation note;
  `scripts/capture-installer-catalog.mjs` reads `skills@1.11.0` and regenerated
  `installer-catalog-tools.ts` (goose/zencoder universal shared; goose keeps declared
  `.config/goose/skills` catalog string); hand-authored apply fixtures updated (workflow.test.ts,
  opsx-types.test.ts, planning-cli-projection.test.ts, opsx-kernel.test.ts); three new apply
  contract tests (required/empty/reject-absence, unreadable-listed). Focused: 121 passed.
  goose/zencoder scope tests added (registry 76, tool-init 32).
- S3 (`f8492517`): 23 `official-cli-v24-*` suites renamed to `official-cli-v25-*`, helper
  `official-cli-v25-fixtures.ts` (no floor runner; 2.5.0 is the floor); floor cases removed;
  `official-cli-v24-boundary-fixtures.test.ts` added (identity 2.4.2, unsupported under v25 gate,
  no `trackingFiles`, `preset_unreadable` → `change_error`, old reference pair, goose/zencoder
  own-folder delivery); new `official-cli-v25-skill-references-fixtures.test.ts` (core 7/19,
  custom all-workflow 13/24, 24 project and 24 globalSkills rows after removal, restore, empty
  follow-up plan); apply-readiness suite gains trackingFiles single/glob/zero/unreadable/all_done
  assertions; preset suite gains `preset_unreadable`; project-config suite gains CRLF-preserving
  edit + fresh `skillsScope` placement; agent-delivery suite gains goose/zencoder shared-only
  proof; Explore digest rotates to `4855701395ca`; `openspec-cli-2` and `openspec-cli-240`
  deleted from package.json/lockfile plus retired v23 helper/boundary files; tsconfig lanes
  renamed and `planning-cli-projection.test.ts` + `opsx-kernel.test.ts` added to the
  cli-projection lane; pin guards rotate (`EXPECTED_COMMIT` `7c853de7...`,
  upstream-contract-regression adds 2.5 sources, cold-start commit, W2 script 2.5.0);
  server/web positive samples 2.4.2 → 2.5.0, negative 2.3.0/2.6.0 boundaries and range copy
  `>=2.5.0 <2.6.0`, cli-health-gate negative 2.5.0 → 2.6.0 and retired list gains 2.4.2.
  `node scripts/check-openspec-reference.mjs` passed on `7c853de7`.
- S4 (`f8492517`): AGENTS.md v25 architecture decision + live pin (`v2.5.0`, `7c853de7`),
  CLAUDE.md current report pointer `references/openspec-2.5.0-report.md`, README.md /
  README-zh.md / packages/cli/README.md v25 (25 / 2.5 window, `@2.5` install), major changeset
  `.changeset/openspec-cli-25-rotation.md`; dated 2027-01-01 headers added to every changed
  TS/TSX; production comments citing the admitted line rotate to 2.5.
- Round-C (`/tmp/round-c-review-25.md`): **7.5/10**, REJECT until P1 header/doc fixes. All
  production logic and pinned fixture runtime evidence passed; the P1 set is mechanical
  truthfulness repairs (settings.tsx fake 2.5.2 history + missing 2027 line,
  workflow-invocation-service.test.ts missing 2027 line, 22 v25 suites whose 2026-12-23 history
  line was bulk-rewritten to 2.5.0, mangled web v24 window comments, Explore/preset header
  facts). Follow-up commit restores every historical line, corrects the Explore digest/preset
  narrative, adds the missing headers, and fixes the README references wording + gate test
  titles. `router.test.ts` was tried in `tsconfig.transport-tests.json` and reverted: it carries
  pre-existing errors (`Promise.withResolvers` lib target, broad mock types, missing Context
  fields), so the documented typecheck-lane exception stands (runtime Vitest gate covers it).
- Gate status at log time: `pnpm format:check` green, `pnpm lint:ci` green (0 errors),
  `pnpm typecheck` green after the server fixture fix, `pnpm test:root` green once a temporary
  `/tmp/v25-bin/npm` shim was added (this machine lacks a global npm binary; main baseline fails
  identically without it), `pnpm test:browser:ci` green. `pnpm test:ci` re-running after the
  core fake-version/status-warnings fixes.

## Round-C disposition and gate run (2027-01-01)

- Round-C first pass: **7.5/10 REJECT** (`/tmp/round-c-review-25.md`) — production logic and
  pinned-fixture runtime evidence passed; P1 items were header/history truthfulness (settings.tsx
  2.5.2 history typo, missing 2027 header on workflow-invocation-service.test.ts, 22 v25 suites
  with bulk-rewritten 2026-12-23 history, mangled web v24 windows, Explore/preset header facts).
- Fix commit `2741be96` restored every historical line, corrected Explore/Preset narrative, added
  missing headers, fixed README references wording (eight workflow skills plus router), gate test
  titles, helper comment, fake CLI gate/version (opsx-kernel-cli-projection `startsWith('2.5')`,
  status-warnings `2.5.0`), and documented the router.test.ts typecheck-lane exception.
- Round-C2 (`/tmp/round-c2-review-25.md`): **9.0/10 APPROVE Round-C 进入门禁/PR** with no P0/P1;
  P2 comment leftovers (current-line "admitted 2.4" wording, one historical line typo, fixture
  root names) cleaned in `69b29d56`.
- Environment gate notes: this machine has no global `npm` binary (`command-invocation.test.mjs`
  fails identically on untouched main); a temporary `/tmp/v25-bin/npm` shim (bundled npm-cli.js)
  was used to execute `pnpm test:root`. The worktree's `better-sqlite3` native binding was
  missing after a non-install pnpm run; copied the existing main-checkout `build/` directory into
  the worktree (ignored node_modules path, no tracked change) and `translation-cache-adapter`
  passed. These are environment facts, not production changes.
- Gate status: `pnpm format:check` green; `pnpm lint:ci` green; `pnpm typecheck` green (after
  server fixture trackingFiles fix); `pnpm test:browser:ci` green; full `pnpm test:ci` re-run
  after Round-C fixes pending at log time.

## PR delivery (2027-01-01)

- PR #357 opened from `target/openspec-cli-25` against `main` (base `1e0d0d7b`); Changeset Gate and CI
  Scope passed; Fast Gate and Windows Portability Gate pending at log time.
- Local `test:ci` EXIT=0 after: temporary `/tmp/v25-bin/npm` shim (machine lacks global npm),
  copying main checkout's ignored `better-sqlite3/build` into worktree node_modules, building the
  pinned reference CLI (`node scripts/prepare-openspec-reference.mjs`), and completing the 2.5
  apply envelope in the historical 1.6 reference-fixture wrapper (`0eac1c1f`).

## Archive (2027-01-01)

- PR #357 merged at `2027-01-01T12:30:24Z` (merge commit `d1da28e1ec3b4a04e54274b584ade065baca882b`).
  First CI run's Fast Gate flaked on `store-observation-service.test.ts:127` (Git worktree watcher
  regression test, file identical to `origin/main`, local 3/3 pass); zero-change rerun succeeded on
  Fast Gate, both Browser Gate shards, and Windows Portability Gate.
- Archived with the pinned 2.5.0 CLI: `openspec archive update-openspec-cli-25 --yes` moved the
  change to `openspec/changes/archive/2027-01-01-update-openspec-cli-25/` (+1 added, ~15 modified,
  1 renamed across four specs). Post-archive `openspec validate --specs`: 20 passed / 0 failed
  (pre-existing placeholder-Purpose warnings baseline). `references/openspec` gitlink stays
  `7c853de78c51fc31a2728296f38eae754b9798d5`.

### 2027-01-01 — Delivery and release evidence

- **Rotation PR #357** merged `2027-01-01T12:30:24Z` as `d1da28e1ec3b4a04e54274b584ade065baca882b`
  (head `a47c21b6`). First run `53135156786` failed Fast Gate on `store-observation-service.test.ts:127`
  (Git worktree watcher assertion; file identical to `origin/main`, 3/3 local passes), which cascaded
  to skipped Browser Gate shards; a zero-change `gh run rerun --failed` passed Fast Gate, both Browser
  Gate shards, Windows Portability Gate, CI Scope, and Changeset Gate.
- **Archive PR #358** merged `2027-01-01T12:34:04Z` as `3a31e6aae399413d30c11b030ad28f04b772211e`;
  post-archive `openspec validate --specs` = 20 passed / 0 failed (pre-existing placeholder-Purpose
  warnings remain baseline).
- **Release PR #359** merged `2027-01-01T12:35:44Z` as `7d8b1b871a65e90ce12cc3889e0f3781144425f1`
  (release commit `5311af8b`); release workflow `53139328301` completed success (Publish Packages
  4m44s; npm reported "package is being processed" for `@openspecui/web` and `openspecui`, both
  appeared minutes later).
- Environment facts: main checkout had no global `npm` binary (temporary `/tmp/v25-bin/npm` shim for
  local `test:root`); `pnpm changeversion` ran from the main checkout after `git pull --ff-only` and
  `git submodule update --init references/openspec`; the worktree's `better-sqlite3` native binding
  was copied from the main checkout's ignored `node_modules` for the local `test:ci` run.

Four independent release facts, each verified separately:

| Fact           | Value                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------- |
| Main head      | `7d8b1b87` (version PR #359 merge; version commit `5311af8b`, package version `25.0.0`)      |
| Remote tags    | `openspecui@25.0.0`, `@openspecui/{core,server,web,search}@25.0.0`, all peeled to `7d8b1b87` |
| GitHub Release | `openspecui@25.0.0`, not draft, not prerelease, published `2027-01-01T12:40:53Z`             |
| npm            | `latest` = `25.0.0` for all five packages; each `@25.0.0` manifest resolves                  |

The submodule gitlink is unchanged at `7c853de7...` (v2.5.0) in the version commit `5311af8b` and on
`main` at `7d8b1b87`.

## Post-release residual corrections (2027-01-01 Asia/Shanghai)

A late independent review of an earlier checkpoint plus direct HEAD verification found residual
documentation/comment/lane issues that landed after the 25.0.0 release. This follow-up PR changes no
runtime behavior, no package output, and no version:

- **Evidence report / archived loop facts**: `references/openspec-2.5.0-report.md` — replaced the
  overbroad "OpenSpecUI reads config, never edits it" claim with the actual Project Binding/Active
  Root patch-field scope; qualified `preset_unreadable` as a single-line flow/JSON difference
  (multi-line malformed preset metadata already reports `preset_unreadable` on 2.4.2/2.4.0; re-probed
  on both pinned binaries), corrected the catalog diff line count, recorded the pre-existing
  readerless `openspec-cli-110`/v11 helper residue, and noted three (not two) v24 floor proofs in
  two suites. `loop/intake.md` and `loop/research-plan.md` were corrected in the same way
  (config-edit scope, non-admission-scoped `trackingFiles` premise, retired wrong-floor title
  convention).
- **Specs**: renamed the wrong-floor scenario title "The 2.4.0 floor lacks the Explore references"
  to "The 2.4.2 boundary lacks the 2.5 Explore references" and qualified the 2.4.2 single-line
  preset boundary in both the living and archived `opsx-workflow-ui` deltas; removed the duplicate
  2.5 trackingFiles decode scenarios from `projection-contract-truth` (they stay owned by
  `openspec-cli-integration`'s OpenSpec 2.5 Typed Decode Surface).
- **Headers/comments**: restored mechanically rewritten historical header facts (2026-12-07
  `pinned 2.4.1`, 2026-12-05 original-request `v2.4.1`, `capabilities24` aliases, 2026-12-23
  `2.4.2` fake-session line) across the v25 suites and `workflow.test.ts`; refreshed
  comment-only current-line references (2.4 → 2.5 for admitted-line comments in tests/kernel
  tests, single-line preset test titles, and the `AGENTS.md` preset sentence); updated the top
  `updated 2027-01-01` date on edited TS/TSX headers.
- **Typecheck lanes**: `openspec-compat.test.ts` and `upstream-contract-regression.test.ts` join
  `packages/core/tsconfig.workflow-contract-tests.json`; `opsx-kernel-status-warnings.test.ts`
  joins `packages/core/tsconfig.cli-projection-tests.json`. The three server tests
  (`agent-update-plan-preview-router`, `change-diff-evidence-service`, `cli-validate-findings-router`)
  and `router.test.ts`, plus the four web tests, remain outside named lanes because they carry
  pre-existing strict typecheck errors in a standalone lane (re-verified this round); the runtime
  Vitest gate covers them, consistent with the documented `router.test.ts` exception above.

Verified after correction: `pnpm format:check` green (all changed files), `pnpm lint:ci` 0 errors
(6 pre-existing warnings), `pnpm typecheck` green across all packages, `openspec validate --specs`
20 passed / 0 failed (strict matches the main baseline: 9 passed / 11 pre-existing strict
warnings), focused core (12 suites / 141 tests) + server (10 suites / 167 tests) + web (6 suites /
74 tests) all passed. The `.changeset/v25-residual-truth-surfaces.md` empty changeset keeps the
Changeset Gate satisfied without a release.

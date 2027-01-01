<!--
Orthogonal intents (created 2027-01-01 Asia/Shanghai):
1. One falsifiable checkpoint per slice tied to mechanical commands.
2. Record dual-channel review scores before production edits.
3. Record delivery/release facts only after they occur.

Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Checkpoints — update-openspec-cli-25

## CP1 — Detection and window

- [x] Detection uses submodule `git fetch origin --tags` + `git tag --list 'v1.*'`/npm latest; pinned
      v2.4.2 `4f28a56a` vs latest stable v2.5.0 `7c853de7`; npm latest 2.5.0; remote main at `1e0d0d7b`
      with no existing v2.5.0 follow-up; latest archive `2026-12-26-update-openspec-cli-242`.
- [x] Classification recorded: new minor line admitted as new major OpenSpecUI 25; `src/index.ts`
      byte-identical; `docs/agent-contract.md` 1-line contract change (trackingFiles, tasks deprecated).
- [x] Window constants: major 25, series `'2.5'`, `>=2.5.0 <2.6.0`, floor/recommended 2.5.0, next
      2.6.0, tag `v2.5.*`; mirror constants in scripts rotated; compat test updated.
- [x] Registry series `'2.5'`; `'2.4'` in provenance union; parseOpenSpecCliSeries admits 2.5.x and
      rejects 2.4.x; generator baseline 2.5.0; cleanup fallback label rotated; tests updated.

## CP2 — Apply contract and installer catalog

- [x] `CliApplyInstructionsSuccessSchema` requires `trackingFiles: string[]`; ApplyInstructions input
      and projection schemas include it; kernel explicit rebuild preserves it; tests decode real 2.5.0
      payloads including empty/unreadable cases; `tasks` remains required with deprecation note.
- [x] `scripts/capture-installer-catalog.mjs` reads `skills@1.11.0`; regenerated
      `installer-catalog-tools.ts` carries goose/zencoder universal shared facts; tests assert the facts
      and scope resolution; `tool-init-state`/registry behavior green.
- [x] `openspec validate update-openspec-cli-25 --strict` exits 0.

## Review evidence (P3)

- [x] Codex Round-A: score 6.5/10, NO-GO until P1 fixes; all five P1 and the P2 checklist folded
      into `584a9aac` (report, research-plan, deltas).
- [x] Codex Round-B: score 8.8/10, **APPROVE Round-B 进入实现**; P2/P3 wording and fixture-shape
      clarifications folded in the commit following Round-B.
- [ ] Secondary ZCode child-agent channel: infrastructure-blocked in this environment
      (`ECONNREFUSED 127.0.0.1:18899`; local provider gateway down). Codex review is the sole
      independent channel for this rotation; this limitation is recorded, not hidden.

## CP3 — Fixture matrix and executable proofs

- [x] `openspec-cli-25` (2.5.0) positive; `openspec-cli-24` (2.4.2) boundary suite; `openspec-cli-2` and
      `openspec-cli-240` retired with readers; all 23 suites renamed/rotated to v25; lanes updated so
      every new/changed fixture is typechecked; no `as any`/suppression/timeout inflation.
- [x] New proofs: trackingFiles branches, eight-skill reference delivery + update restore, preset_unreadable
      vs change_error boundary, config placement above comments, goose/zencoder 2.5.0 vs 2.4.2.
- [x] Pin guards: `EXPECTED_COMMIT`, upstream-contract-regression, cold-start commit/version, W2 commit/
      version all 2.5.0/`7c853de7...`; `node scripts/check-openspec-reference.mjs` exits 0.
- [x] Round-C implementation review: first pass REJECT 7.5/10 (mechanical header/history fixes), Round-C2 **APPROVE 9.0/10** on `2741be96`; P2 comment cleanup folded in `69b29d56`; secondary ZCode child-agent channel infrastructure-blocked (`ECONNREFUSED 18899`).

## CP4 — Truth surfaces and audit

- [x] Four spec deltas validate strict; AGENTS.md decision + live pin; CLAUDE.md report pointer; READMEs
      (`README.md`, `README-zh.md`, `packages/cli/README.md`) state v25/2.5; major changeset.
- [x] Mechanical full-repo grep audit for old/new literals with positive control, every hit classified;
      no live current-pin statement left on 2.4.2/4f28a56a; header obligation satisfied for every changed
      TS/TSX file.

## CP5 — Delivery and release

- [ ] Full gates green (format:check, lint:ci, typecheck, test:ci, test:browser:ci) with environment
      baseline recorded if macOS watcher tests fail identically on untouched main.
- [x] Implementation PR #357 opened, CI green, merged with verified `mergedAt`
      (`2027-01-01T12:30:24Z`, merge commit `d1da28e1ec3b4a04e54274b584ade065baca882b`); first run's
      Fast Gate flaked on the pre-existing `store-observation-service.test.ts` watcher assertion
      (identical to origin/main; passes locally 3/3) — a zero-change rerun passed all gates including
      Browser Gate shards and Windows Portability Gate; archive applied with pinned
      CLI and validation passing; archive PR merged with verified `mergedAt`.
- [ ] Release (Manager Mode per active request step 6): `changeversion` from main checkout; version PR
      CI green/merged; release workflow success; four independent facts per package (main head, tags,
      GitHub Release, npm per-package latest/version); gitlink stays `7c853de7...`; cleanup and residue
      audit reported.

<!--
Orthogonal intents (created 2026-12-23 Asia/Shanghai):
1. One falsifiable checkpoint per slice, tied to mechanical commands.
2. Record the dual-channel review scores and disposition before implementation.
3. Record delivery/release facts only after they actually happen.

Original request (2026-12-23): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Checkpoints — update-openspec-cli-242

## CP1 — Identity rotation

- [x] Alias `openspec-cli-24` resolves to `@fission-ai/openspec@2.4.2`; lockfile change is the minimal
      identity/skills patch; `--version` prints `2.4.2`.
- [x] `PINNED_OPENSPEC_V24_VERSIONS = ['2.4.2']`, bins key `'2.4.2'`, generator baseline `'2.4.2'`,
      all exact commit constants = `4f28a56a994ddbcdd647c1639036ab8c8b6d62a6`.
- [x] `node scripts/prepare-openspec-reference.mjs` builds the pinned 2.4.2 submodule distribution
      and exits 0; `node scripts/check-openspec-reference.mjs` exits 0.
- [x] Full-repo mechanical literal audit: every remaining `2.4.1` / `28818247` hit in production, tests,
      scripts, root docs, and READMEs is classified as historical provenance, a negative control, or an
      in-window parse sample; the living `openspec/specs/**` text that still states 2.4.1 / 1.17.0 is the
      archive-pending stale baseline this change's MODIFIED deltas rewrite at archive (not a deliberate
      keep; see `implementation.md` audit section).
- [x] `OPENSPEC_CLI_MIN_VERSION` / target/recommended min still `'2.4.0'`, accepted range
      `>=2.4.0 <2.5.0`, next-series `'2.5.0'`.

## CP2 — Explore reference fixture proof

- [x] New fixture proves 2.4.2 project-scope init writes both reference files and digest; global-scope
      init writes reference files under global tree.
- [x] Missing references produce project-scope `add` rows and global-scope `globalSkills` `add`/`clean`
      rows; dry-run is non-writing; settled update restores and next plan is empty.
- [x] 2.4.0 floor lacks references and metadata; existing 2.3.0 boundary stays exact identity and
      unsupported under v24 gate.
- [x] All 22 existing `official-cli-v24-*` fixtures + new fixture pass against `openspec-cli-24` 2.4.2.

## CP3 — Truth surfaces and review

- [x] Report and all four spec deltas validate under `openspec validate update-openspec-cli-242 --strict` (three overlong bodies shortened in Round-A folding; exit 0).
- [x] The delta files in `openspec/changes/update-openspec-cli-242/specs/**` repair the stale `opsx-workflow-ui`
      positive executable claims to 2.4.2, the `projection-contract-truth` generator baseline to 2.4.2, and the
      config center baseline to 2.4.2; the living `openspec/specs/**` files keep their pre-archive baseline
      until the archive PR applies these deltas.
- [x] `AGENTS.md` decision and live pin updated; `references/openspec` gitlink `4f28a56a`.
- [x] Changeset present (`@openspecui/core: patch`, `openspecui: patch`).
- [x] Round-A dual-channel findings folded; Round-B explicit approval recorded: Codex channel APPROVE, score
      9/10 at `90859d55` (Round-A 6/10 -> Round-B v2 8/10 -> Round-B v3 9/10); research channel findings folded
      and re-verified at `90859d55`.
- [x] Round-C implementation review: Codex v1 NEEDS_CHANGES 8/10 at `6f58a07a` (4 P1 + 4 P2), v2
      NEEDS_CHANGES 8/10 at `7289ba31`, v3 NEEDS_CHANGES 9/10 at `69c8de77`, v4 APPROVE 10/10 at
      `4d560a15`; all findings folded across `824710c8`, `7289ba31`, `69c8de77`, `4d560a15`.
      Research channel Round-C at `af4e1e00`: NEEDS_CHANGES 8/10 (3 P1 + 6 P2); folded in
      `334f04c9` (living-spec audit wording, nine fixture intent headers, 74/74 six-file web
      record, arithmetic/README headers/executor+router comments/intake/report count/60s timeouts).
      Re-review at `334f04c9`: Codex v5 NEEDS_CHANGES 8/10 and research NEEDS_CHANGES 9/10 on the
      same three newly rewritten fixture-intent attributions (2.4 note-code widening restored to
      2.3; nonexistent 1.13.2 control claim replaced with the real 2.3.0 boundary suite; the
      project-config `invalid_store_pointer` control stated as measured on both 2.4.2 and 1.16.1)
      plus the stale 63→64 TS/TSX count; all folded in `e393b84a`. Final Round-C re-review at
      `e393b84a`: Codex APPROVE 10/10 (v5 findings fixed, three focused fixture suites 8/8, format
      clean, strict valid, audit stable 94/35/59, all 64 headers dated); research channel final
      re-review at `7000d374` APPROVE 9/10 (all four v5 findings folded and independently
      reproduced; one non-blocking pre-existing P2 note on upstream note-code widening era left as
      a separate truth-sweep candidate, out of scope).

## CP4 — Delivery and release

- [x] Every changed TS/TSX physical file (64) carries a 2026-12-23 dated header entry, verified mechanically; focused fixtures green; `format:check` clean, `lint:ci` 0 errors (6 baseline warnings), `typecheck` all packages green, `test:browser:ci` green, `test:root` 75 passed, CLI 174 passed/11 skipped, Web 1289 tests passed; full `test:ci` stops at core and server on the documented macOS 27.2 `@parcel/watcher` zero-events baseline (core 24 failed/946 passed, server 32 failed/645 passed; representative failures reproduced identically on unmodified `main`); no timeout was widened; SSG/export not affected (no static/projection change).
- [x] Implementation PR #353 merged with `mergedAt` verified: `2026-12-26T02:19:47Z`, merge commit `1c6a817f`. All required checks green on final head `c6fd1f41` (run 51278764219): Changeset Gate, CI Scope, Fast Gate, Browser Gate + both shards, and Windows Portability Gate. The first Windows run failed one web unit test (`change-diff-evidence.test.tsx` row-chip, 1288/1289) — a timing flake: locally 5 consecutive runs passed 10/10 and the zero-change `gh run rerun --failed` passed; no timeout was raised. Post-archive `validate --specs` = 20 passed / 0 failed (pre-existing placeholder-Purpose strict warnings remain baseline).
- [x] Archive PR #354 merged with `mergedAt` verified: `2026-12-26T02:22:48Z`, merge commit `9b712383`; `validate --specs` 20 passed / 0 failed; gitlink unchanged at `4f28a56a`.
- [x] Release: version PR #355 merged `2026-12-26T02:24:25Z` as `8d0d3533` (changesets co-versioned `.changeset/adopt-ui-sdk-button-group.md` + `.changeset/openspec-cli-242-rotation.md` to 24.0.3); release workflow `51883607942` completed success; five remote tags (`openspecui@24.0.3`, `@openspecui/{core,server,web,search}@24.0.3`) all peeled to `8d0d3533`; GitHub Release `openspecui@24.0.3` not draft, not prerelease, published `2026-12-26T02:31:12Z`; npm `latest` = `24.0.3` and `version` = `24.0.3` for all five packages.
- [x] Submodule gitlink unchanged at `4f28a56a` on main (`8d0d3533`) and in the version commit `ef3cd5be`.
- [x] Worktrees/branches/temp/probe processes cleaned and residual audit reported: worktree removed; local + remote `target/openspec-cli-242` and `docs/archive-update-openspec-cli-242` deleted; changeversion branch kept by convention; `/tmp` scratch removed; own herdr workspace `w9R` closed while shared server kept running; no lingering vitest/changeversion processes; ports 3000/3100/5173/18900 clear.

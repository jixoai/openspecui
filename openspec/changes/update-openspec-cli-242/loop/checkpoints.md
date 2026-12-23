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
- [x] Full-repo mechanical literal audit: no live current pin statement remains `2.4.1` / `28818247`;
      every remaining hit classified as deliberate keep.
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
- [x] Stale `opsx-workflow-ui` positive executable claims are repaired to 2.4.2; `projection-contract-truth`
      generator baseline says 2.4.2; config center baseline says 2.4.2.
- [x] `AGENTS.md` decision and live pin updated; `references/openspec` gitlink `4f28a56a`.
- [x] Changeset present (`@openspecui/core: patch`, `openspecui: patch`).
- [x] Round-A dual-channel findings folded; Round-B explicit approval recorded: Codex channel APPROVE, score
      9/10 at `90859d55` (Round-A 6/10 -> Round-B v2 8/10 -> Round-B v3 9/10); research channel findings folded
      and re-verified at `90859d55`.
- [ ] Round-C implementation review: Codex Round-C NEEDS_CHANGES 8/10 on HEAD `6f58a07a` (4 P1: remaining
      live 1.15/2.3 comments; audit count/classification mismatch; Explore fixture missing win32 copy branch;
      audit scope omitted production/test surfaces; plus 4 P2). Folding in progress; approval pending.

## CP4 — Delivery and release

- [ ] Every changed TS/TSX physical file carries a 2026-12-23 dated header entry, verified mechanically; focused fixtures green; format/lint/typecheck/test:ci/test:browser:ci gates run with actual results
      recorded; clean SSG/export not affected or verified per repo law.
- [ ] Implementation PR merged with `mergedAt` verified; archive PR merged with `mergedAt` verified.
- [ ] Release: main head (version PR merge), remote tags, GitHub Release, per-package npm all verified
      independently.
- [ ] Submodule gitlink unchanged at `4f28a56a` on main after version commit.
- [ ] Worktrees/branches/temp/probe processes cleaned and residual audit reported.

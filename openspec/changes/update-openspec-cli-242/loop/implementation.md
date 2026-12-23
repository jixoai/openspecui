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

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

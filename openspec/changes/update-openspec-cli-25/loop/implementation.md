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

(to be filled after Round-A/Round-B)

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

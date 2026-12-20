## 1. Research and Planning

- [x] 1.1 Intake captured the active UI SDK adoption objective, Switch scope, non-goals, and acceptance boundary in `loop/intake.md`.
- [x] 1.2 Exact beta.26 tarballs/metadata were inspected; Dialog/Popover/Tooltip/Menu candidates were reviewed; shared Switch was selected in `loop/research-plan.md`.
- [x] 1.3 Preserve/change/retire matrix and exact beta.26 Switch compatibility fixture passed before workspace dependency installation.

## 2. Implementation

- [x] 2.1 Worktree `feat/adopt-ui-sdk-switch` and exact beta.26 SDK pin rotation were recorded; isolated fixture passed 7/7.
- [x] 2.2 Red tests were captured against baseline (native checkbox/required + aria-disabled failures); SDK-backed Switch implementation and unit/browser fixtures landed.
- [x] 2.3 Required local gates, SSG/CLI export, and independent focused review pass (review returned no blocking findings; non-blocking test/doc suggestions addressed). PR/CI/merge/archive evidence is recorded separately.

## 3. PR and Release Gates

- [x] 3.1 `.changeset/adopt-ui-sdk-switch.md` exists for published Web/CLI behavior and dependency changes.
- [x] 3.2 Focused and repository-wide checks pass; clean SSG rebuild and real CLI export pass.
- [x] 3.3 PR #348 required checks passed on `5e910732` (Changeset Gate, CI Scope, Fast Gate, Windows Portability Gate, Browser Gate and shards); merged at `2026-12-20T03:26:20Z` as `7c1f5954`. The initial Windows Portability Gate failure was classified by a same-SHA zero-change rerun (`3c8e1157`) passing with no timeout changes.

## 4. Merge Readiness

- [x] 4.1 OpenSpec archive flow completed after merge (`2026-12-20-adopt-ui-sdk-switch`; `opsx-ui-views` from `validate --specs --strict` and the archived change from `validate --archived --strict` are valid; unrelated pre-existing archived/placeholder findings remain unchanged).
- [x] 4.2 Release remains a separate Manager Mode decision after this archive merge; no release is claimed by this archive. Four independent release facts are recorded in the delivery report when release runs.

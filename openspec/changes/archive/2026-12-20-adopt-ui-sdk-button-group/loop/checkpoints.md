## 1. Research and Planning

- [x] 1.1 Intake captured the active UI SDK adoption objective, ButtonGroup scope, non-goals, and acceptance boundary in `loop/intake.md`.
- [x] 1.2 Exact beta.26 contracts were compared for ToggleGroup, SegmentedControl, Dialog, Popover, Tooltip, and Menu; shared ButtonGroup -> ToggleGroup was selected in `loop/research-plan.md`.
- [x] 1.3 Preserve/change/retire matrix and exact beta.26 ToggleGroup + Base UI Tooltip compatibility fixture ran before production edits; accurate pass/fail scope is recorded in `loop/research-plan.md`.

## 2. Implementation

- [x] 2.1 Worktree `feat/adopt-ui-sdk-button-group` and required `ariaLabel` callsite updates landed (12 calls / 8 files).
- [x] 2.2 Red tests captured against baseline; SDK-backed ButtonGroup and unit/Chromium/Storybook/SettingsStatic coverage landed.
- [x] 2.3 Required local gates, SSG/CLI export, header audit, and independent focused review pass (review verdict: PASS — no blocking findings; non-blocking suggestions addressed).

## 3. PR and Release Gates

- [x] 3.1 `.changeset/adopt-ui-sdk-button-group.md` exists for the published Web/CLI behavior change.
- [x] 3.2 Focused and repository-wide checks pass; clean SSG rebuild and real CLI export pass. (Web/App unit, repository typecheck, root browser CI, format/lint, clean SSG rebuild, real CLI export, mandatory static suites, SettingsStatic render test, OpenSpec validate, and header audit recorded in `loop/implementation.md`.)
- [x] 3.3 PR #351 required checks passed (Changeset Gate, CI Scope, Fast Gate 5m27s, Windows Portability Gate 17m38s, Browser Gate, Browser Gate Web 2m19s) and merged at `2026-12-20T04:41:38Z` as `3150f866`.

## 4. Merge Readiness

- [x] 4.1 OpenSpec archive flow completed after merge (`2026-12-20-adopt-ui-sdk-button-group`; `opsx-ui-views` from `validate --specs --strict` and the archived change from `validate --archived --strict` are valid; unrelated pre-existing archived/placeholder findings remain unchanged).
- [x] 4.2 Release remains a separate Manager Mode decision after this archive merge; no release is claimed by this archive. Four independent release facts are recorded in the delivery report when release runs.

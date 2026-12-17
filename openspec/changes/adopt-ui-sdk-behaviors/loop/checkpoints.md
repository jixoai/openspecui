## 1. Research and Planning

- [x] 1.1 Intake captured the user's long-term UI SDK objective, domain-authority boundaries, and non-goals in `loop/intake.md`.
- [x] 1.2 Exact beta.25 package metadata and tarballs were inspected; ContextMenu's wrapper-collision mismatch was recorded as a family-specific no-go; React Tabs was identified as the recommended candidate in `loop/research-plan.md`.
- [x] 1.3 Owner approved the Tabs pilot, preserve/change contract matrix, and no-go loopback gates on 2026-12-15.

## 2. Implementation

- [x] 2.1 Worker recorded the approved scope, branch/worktree, and exact HEAD before production edits; the compatibility proof ran against isolated exact beta.25 tarballs.
- [x] 2.2 Worker synchronized the approval, exact compatibility result, implementation, and jsdom limitation in `loop/implementation.md`; production dependency and source work landed.
- [x] 2.3 The exact beta.25 composition was verified without invalid tablist children: `TabsList` owns one non-interactive item wrapper per `TabsTab`, while close/action controls live in an aligned overlay outside `role="tablist"`. Production tests prove tablist/tab/tabpanel semantics, one tab stop, independent action/close reachability, panel/iframe behavior, and existing owner contracts; the loopback gate was not triggered.

## 3. PR and Release Gates

- [x] 3.1 The approved implementation changes published Web behavior and dependencies, so worker added `.changeset/adopt-ui-sdk-tabs.md`.
- [x] 3.2 After focused review passes, required applicable local checks pass; Web/SSG changes rebuild SSG and run the real CLI export path. Final browser walkthrough remains Owner-owned.
- [ ] 3.3 PR required checks pass; no PR is opened/updated before required local checks pass.

## 4. Merge Readiness

- [ ] 4.1 OpenSpec archive flow is completed only after implementation and delivery evidence are complete.
- [ ] 4.2 PR merge is approved under the repository's branch-protection and maintainer policy.

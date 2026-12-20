## Implementation State

The shared Web `ButtonGroup` owner now delegates single-select toggle state, named group semantics, roving focus, and keyboard activation to the stable `@ui-sdk/react/toggle` `ToggleGroup` + `Toggle` primitives from the already-pinned exact `0.1.0-beta.26` SDK pair, while preserving OpenSpecUI's controlled `value`/`onChange`, visual geometry/states, option presentation, per-option Base UI Tooltip, and all eight consumer files. The root is `role="group"` with a required `ariaLabel`; every option remains a native `<button type="button" aria-pressed>` and all 12 production callsites pass meaningful group names. No dependency or lockfile change is part of this slice.

## Decisions Taken

- Use stable `ToggleGroup` / `Toggle` rather than `@experimental` `SegmentedControl` in beta.26. This preserves the established `aria-pressed` button-toggle contract documented by the archived 2026-05-08 OPSX invocation decision and avoids changing roles to `radiogroup`/`radio` or arrow-select side effects across 12 callsites.
- Keep `ButtonGroup`'s public component name, generics, option shape, tone/presentation props, and callback flow. Add only the required accessible group name `ariaLabel`.
- Map caller `value` to SDK `[value]` with `deselectable={false}` and invoke `onChange` only for a defined value different from the current `value`. Active/disabled clicks are suppressed by the SDK state machine before the callback, and the wrapper repeats the guard so the callback contract is self-contained.
- Preserve per-option Base UI `Tooltip` wrapping (including the disabled-trigger span) and icon-only `aria-label`/`title`; no SDK `web.css`/`layer.css` import.
- Disabled options now render `aria-disabled`/`data-disabled` without native `disabled` because the SDK keeps group-disabled toggles arrow-focusable but inert; explicit `cursor-not-allowed opacity-50` classes preserve the prior visual state and suppress inactive hover styling.
- Required-TS-header audit and static Settings coverage were added after focused change-doc review; every changed TS/TSX file (source, story, tests, routes) carries a timestamped orthogonal-intent/original-request header.

## Verification Evidence

- Compatibility fixture (isolated exact beta.26 packages + Base UI 1.3.0 Tooltip in jsdom): first test passed (Tooltip composition via focus + delay-0 disabled hover, `role="group"`/name, `aria-pressed`, active/disabled click suppression); second test's arrow-focus assertions passed before its jsdom-only Space synthesis assertion failed (`fireEvent.keyDown` does not synthesize native button click in jsdom; not product evidence). Chromium later proved native Space/Enter, click, disabled arrow focus, active-click no-op, and default-delay Tooltip hover/focus.
- Baseline red proof (6-test baseline version of `button-group.test.tsx` before implementation, before the later disabled-Tooltip case was separated): **5 failed / 1 passed** — missing `role="group"`/accessible name, missing roving tabindex/arrow movement, missing `aria-disabled`, and extra active re-click callback failed at runtime. The current test file has 7 tests. Required `ariaLabel` enforcement is proven by typechecking all 12 callsites and test files without casts/suppressions.
- Focused unit after implementation: `button-group.test.tsx` **7/7**; related consumer suites (`folder-editor-viewer.test.tsx`, `settings.test.tsx`, `opsx-propose.test.tsx`, `terminal-spawn-command-dialog.test.tsx`, `environment-global-config-section.test.tsx`, `config-schema-catalog/files/mutation.test.tsx`) **114/114**; `settings-static.test.tsx` **1/1**.
- Chromium fixture: `src/components/button-group.browser.test.tsx` **3/3** in the configured browser suite; registered in `packages/web` `test:browser:ci`.
- Full Web unit suite: `pnpm --filter @openspecui/web test` passed **200 files / 1289 tests**. Full App unit suite: `pnpm --filter @openspecui/app test` passed **68 files / 384 tests**.
- Web browser CI: `pnpm --filter @openspecui/web test:browser:ci` passed — Chromium **10 files / 33 tests** (including ButtonGroup 3/3) and Storybook **4 files / 12 tests** (including ButtonGroup Interactive story).
- Repository browser CI: `pnpm test:browser:ci` exited 0 — xterm-input-panel **7 files / 63 passed / 1 skipped**, App Chromium **4 files / 11 tests**, Web Chromium **10 files / 33 tests**, Web Storybook **4 files / 12 tests**.
- Typechecks: `pnpm --filter @openspecui/web typecheck` and repository `pnpm typecheck` passed (website reports 3 pre-existing Svelte warnings, 0 errors).
- Format/lint: `pnpm format:check` passed on changed files; `pnpm lint:ci` reported **0 errors / 6 pre-existing warnings**.
- Static gate: clean `rm -rf packages/web/dist-ssg packages/web/.vite` followed by `pnpm --filter @openspecui/web build:ssg` passed; mandatory static suites (`entry-client-static.test.tsx`, `static-data-provider.opsx.test.ts`) passed in the full Web unit run and explicit static invocation. Real CLI export `pnpm exec tsx --conditions=development packages/cli/src/cli.ts export -o /tmp/openspecui-export-ui-sdk-button-group-20261220 --clean --dir <worktree>` completed with the pinned OpenSpec 2.4.1 CLI config attached for the run and the temporary config/export removed afterward.
- OpenSpec `validate adopt-ui-sdk-button-group --strict` passed; `git diff --check` clean. Independent focused reviews of the change docs and full implementation returned **PASS — no blocking findings**. Non-blocking suggestions were addressed: explicit same-value guard in the wrapper, browser assertion that the arrow-reached disabled option is Tooltip-wrapped and inert, precise "narrow-containment class preservation" wording, and explicit 6-test baseline red-proof count documentation.

## Divergence Notes

- Disabled option DOM changed from native `disabled` to SDK group semantics (`aria-disabled="true"` + `data-disabled`); CSS disabled styling is now explicit instead of `disabled:` variants. Focus behavior changes intentionally: one roving Tab stop, arrows/Home/End move focus without changing selection, Space/Enter activate; disabled options stay reachable by arrow focus and ignore presses.
- Active-item click no longer calls `onChange` with the same value; callers that previously observed a redundant same-value click will see one fewer callback.
- `ariaLabel` is a required prop; all 12 production callsites and the story were updated. Tooltip content/delay and option presentation remain owned by `ButtonGroup`.

## Owner Manual Walkthrough Cases

1. **Settings groups** — Open Settings Appearance (Theme), OPSX Invocation (Agent invocation mode), and Terminal (Use Theme, Cursor Style) in light/dark and narrow containers: verify pointer selection, Arrow focus without value change, Space/Enter selection, active re-click not repeating mutations, group names via accessibility tree, and unchanged card rhythm/containment.
2. **Config & Schema groups** — Open Environment Global Config (Default Store/Preview/Raw JSON), Schema detail Read/Preview/Edit, and Create mode Init/Fork: verify selected state, disabled Edit/Init/Fork guards (including arrow reachability and option Tooltip), and no layout shift.
3. **Folder / Spawn / Propose / Translation** — Check Folder Editor Viewer icon-only Read/Edit/Preview names/titles/tooltips (including disabled reason), Spawn command config Builder argv/shellLine, OPSX Propose invocation mode, and Translation Display Mode; verify active state, transitions, tooltip positioning, and narrow toolbar wrapping.
4. **Disabled and Tooltip semantics** — In a group with a disabled option, hover/focus the disabled option to confirm Tooltip content, arrow across it to confirm focus reachability, press Space/Enter/click to confirm inert behavior; click the active option to confirm no duplicate callback.

## Loopback Triggers

- SDK ToggleGroup/Toggle DOM or class merging cannot preserve existing ButtonGroup geometry/tone/icon-only layout or Base UI Tooltip trigger composition without a parallel interaction owner.
- Any required consumer cannot accept the new required `ariaLabel`, active re-click no-op, or `aria-disabled` disabled-option semantics.
- Chromium/Storybook/static gates fail in a way that cannot be resolved without changing product-owned layout, accessibility, or mutation contracts.
- Public beta pin rotation changes ToggleGroup/Toggle contracts and breaks Tabs/Switch/ButtonGroup coverage.

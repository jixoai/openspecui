## Implementation State

Owner approved the shared React Tabs first slice and its preserve/change contract on 2026-12-15. The approved implementation is complete in the working tree; exact beta.25 packages are installed and the production `Tabs` owner now delegates generic tab semantics and manual keyboard focus to `@ui-sdk/react/tabs`, while preserving OpenSpecUI ownership of route/session callbacks, tab identity, sibling close/action controls, drag reorder, panel lifetime, indicator geometry, bounded scroll, Terminal palette styling, Workspace iframe retention, and `TabsHandle`.

The shared React `Tabs` family is the approved first production slice. ContextMenu remains no-go for UI SDK beta.25 because viewport-only collision does not satisfy File Explorer's wrapper-boundary clamp. No other SDK family or framework adapter is approved.

Exact dependency resolution: `@ui-sdk/core@0.1.0-beta.25` (SRI `sha512-hKF2mFYdD+nzW8j6M38wXeLPWz/EP1D3DsoXN0XEjnRxTXNgTJvoAiL+MOl7xoqMPqMGQAeKx2shNeRB0xh7yg==`) and `@ui-sdk/react@0.1.0-beta.25` (SRI `sha512-v6gJ/VvMJRU0ZjKA6NJ5tqICrembZ4WC8VMY+Yzc+SbnWAZvM3WqKs8v1Q9/UqnWdTaGE4Gfdm8OcgPdfJS+cw==`) are exact Web dependencies. Web `@types/react` resolves to `19.3.4`, satisfying the adapter's `>=19.2.10` peer. The pre-existing workspace type peer was `19.2.7`.

## Decisions Taken

- Prefer React Tabs as the first candidate because it has a demonstrated tab-widget semantics/keyboard gap across five Web/App product paths, an exact SDK primitive with controlled/manual activation and panel retention, and no floating geometry contract.
- Keep OpenSpecUI ownership of tab identity, navigation and session callbacks, drag reorder, close/action controls, panel payload/persistence policy, indicator and scroll presentation, and domain authority.
- Require manual activation for route-backed tab families; arrow-key focus alone must not trigger route, Workspace, or Terminal selection callbacks.
- The Owner approved the Tabs contract on 2026-12-15. The exact beta.25 compatibility fixture proved tab semantics and independent sibling actions before workspace dependency installation.
- Use `TabsList`/`TabsTab`/`TabsPanel` with a wrapper-owned `activeTab` passed as `UiTabs value` (controlled prop when given, otherwise wrapper state), `activation="manual"`, and the existing `onTabChange` owner. The wrapper keeps per-tab close/action controls as siblings, maps `unmountOnHide` to explicit panel rendering, and keeps custom indicator geometry rather than the SDK indicator. Activating the already-selected tab still reaches `onTabChange` idempotently (Terminal re-activation/read-clear and routed same-tab transfer depend on it). Uncontrolled removal falls back to the first remaining tab without synthesizing a callback; controlled removal leaves owner state untouched until the owner supplies a valid value. Close controls rely only on native button activation (no duplicate `onKeyDown` handler), and `ariaLabel` can override the default `OpenSpecUI tabs` tablist name.
- Do not adopt Svelte or Vue adapters based solely on SDK framework support. The Website mobile navigation disclosure is only a secondary research candidate; its closed-state accessibility behavior is not established by available docs.

## Verification Evidence

- Baseline counterexample: running the new checked `tabs.test.tsx` role assertion against the restored pre-SDK `tabs.tsx` failed at `getByRole('tablist', { name: 'OpenSpecUI tabs' })` because the baseline rendered ordinary buttons without tablist semantics (captured 2026-12-15).
- Focused jsdom: `pnpm --filter @openspecui/web exec vitest run --project unit src/components/tabs.test.tsx` passed **14/14** tests, covering SDK roles/panel links/one tab stop, manual roving focus without selection, sibling close/action non-nesting, reorder, persistent vs `unmountOnHide` panels, controlled/uncontrolled selection, idempotent re-activation, and deterministic removal.
- Focused Chromium: `pnpm --filter @openspecui/web exec vitest run --config vitest.browser.config.ts src/components/tabs.browser.test.tsx` passed **5/5**, proving tablist/tab/tabpanel linkage, manual ArrowLeft/ArrowRight/Home/End focus without selection, standalone Enter/Space activation, native keyboard re-activation of the selected tab once per press, and keyboard close activation once without selecting the tab. The new fixture is listed in `packages/web` `test:browser:ci`.
- Full Web unit suite: `pnpm --filter @openspecui/web test` passed **198 files / 1276 tests** after the final contract-test additions.
- Full App unit suite: `pnpm --filter @openspecui/app test` passed **68 files / 384 tests**. App/Workspace Chromium: `pnpm --filter @openspecui/app test:browser:ci` passed **4 files / 11 tests**, including retained iframe node/Document identity and `display:none` isolation across a Workspace tab switch.
- Root browser CI: `pnpm test:browser:ci` passed xterm-input-panel **63 passed / 1 skipped**, App **11/11**, Web targeted Chromium **27/27**, and Web Storybook **12/12**. The routed-tab Chromium regression file separately passed **7/7** after making its independent-scroll setup wait for the reveal command to settle; the SDK panel presence attributes cause Testing Library's mutation observer to re-check earlier, so the test now waits on scroll stability instead of relying on baseline timing.
- Repository typecheck: `pnpm typecheck` passed (website reports 3 pre-existing Svelte warnings, 0 errors).
- Static gate: clean `rm -rf packages/web/dist-ssg packages/web/.vite` followed by `pnpm --filter @openspecui/web build:ssg` passed. Real CLI export `pnpm exec tsx --conditions=development packages/cli/src/cli.ts export -o /tmp/openspecui-export-ui-sdk-20261215 --clean` passed with **20 specs, 1 change, 93 archives, 126 routes**.
- `pnpm format:check` passed after Prettier formatting; `pnpm lint:ci` reported 0 errors and 6 pre-existing warnings; `openspec validate adopt-ui-sdk-behaviors --strict` passed. Independent focused review of the settled snapshot reported no blocking findings (reviewer noted the ArrowLeft and native-keyboard re-activation coverage gaps, which the final 5/5 browser fixture now closes).
- Agent browser self-check (2026-12-16): an isolated real CLI `serve` instance with the built Web dist was checked in Chromium at 1280x800 and 360px: Change Detail artifact tabs (ArrowRight moved focus without changing selection; Enter selected and updated `?artifact=`), Git Detail `Diff Stream`/`File Tree` tabs at narrow width, Terminal two-tab strip (close/action slot stayed inside the 208px item; ArrowLeft then Enter activation), App Workspaces retained the same iframe node and `contentDocument` across tab switches, and Terminal palette screenshots in light and dark themes showed no clipping or contrast regression. Page-level horizontal overflow was absent at 360px. Screenshots are in `/tmp/openspecui-ui-sdk-smoke/shots/`. Validation server, App dev server, and browser session were stopped and the temporary `openspec/.openspecui.json` CLI override was removed. An independent visual review of the same screenshots found no regression attributable to the Tabs slice; its non-Tabs observations (360px top-bar spacing/overflow, Git File Tree Loading badge placement, dark-theme navigation contrast, and Terminal prompt gutter) are pre-existing surface styling outside this change.

The jsdom run emits a CSS-parser diagnostic for the SDK's injected `@layer ui-sdk` `[hidden]` rule; assertions pass and Chromium evidence confirms the production browser behavior. Audited head side effect: the SDK injects only `@layer ui-sdk { :where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important } }` on first panel bind, scoped to SDK `data-slot` elements; no default SDK CSS/token layer is imported and no application token is overridden.

## Divergence Notes

- The earlier plan's ContextMenu/Terminal menu pilot recommendation was superseded by exact beta.25 collision-boundary evidence and the no-go decision. `loop/research-plan.md` now reflects the Tabs candidate instead.
- The pre-existing App routing/detail unit test doubles for `Tabs` were updated to render shared `tablist`/`tab`/`tabpanel` roles so their assertions continue to represent the shared widget contract.
- The routed-tab browser scroll test now waits for reveal scroll stability before simulating an independent user scroll; this removes a test-timing dependency exposed by SDK panel presence mutations without changing production scroll logic.
- Changeset `.changeset/adopt-ui-sdk-tabs.md` is added for published Web/CLI behavior and dependency changes.
- OpenSpec delta `openspec/changes/adopt-ui-sdk-behaviors/specs/opsx-ui-views/spec.md` records the shared tab semantics and owner boundaries.
- Approved composition decision: `TabsList` contains only the non-interactive per-tab item wrappers with a single `TabsTab` each. Per-tab close/action controls render in an absolute overlay sibling of `TabsList` inside the same scroll track; the item reserves their measured width (`--tab-actions-width`) and the overlay aligns to the item rectangle via `ResizeObserver`/layout sync. Controls are therefore outside `role="tab"` and outside `role="tablist"`, while remaining visually contained in the item background and independent under pointer/keyboard activation. The responsive browser evidence proves the close control's rect stays within its item box at 320px.

## Owner Manual Walkthrough Cases

These are preparation cases for the Owner's final acceptance; automated evidence does not replace them.

1. **Shared tab semantics and manual keyboard activation (Git/Change detail, live)**
   - Setup: from the repository root run `pnpm dev:web` (or an isolated test instance) on a disposable project copy, then open a Change Detail or Git commit detail route with at least two artifact/panel tabs.
   - Trigger: focus the selected tab; press `ArrowRight`, `ArrowLeft`, `Home`, and `End`; then focus an unselected tab and press `Enter`, then repeat with `Space` on another unselected tab; activate a tab with pointer click as well.
   - PASS observation: exactly one `role=tab` has the roving tab stop; arrow/Home/End move focus without changing the selected tab, URL, or panel; Enter/Space/pointer select the activated tab exactly once; the active `role=tabpanel` links via `aria-controls`/`aria-labelledby`. FAIL: focus moves selection/route unexpectedly, duplicate callbacks, or missing panel linkage.
   - Restore: navigate back to the starting route; stop the dev server; no project files are modified.

2. **Sibling close/action controls, reorder, and indicator (Git detail / Web Terminal)**
   - Setup: open a detail surface with a closable or action-bearing tab and a scrollable tab strip in a narrow viewport; optionally start one disposable Terminal session.
   - Trigger: Tab to the close/action button and press `Enter` and `Space`; click tab-local action; drag a tab to reorder; resize the viewport across narrow/wide container widths; re-activate the already-selected tab.
   - PASS observation: close/action controls remain outside `role=tab`, invoke their own callback once without changing selection, close/keyboard activation is not duplicated, reorder preserves panel state and updates order, the selection indicator remains aligned, and the strip owns inline scrolling with no page-level horizontal overflow. FAIL: nested interactive controls, duplicate close callbacks, selection change from action, or indicator/scroll regressions.
   - Restore: close any disposable Terminal session; stop the dev server; no workspace state is persisted.

3. **Workspace iframe retention and Terminal palette containment (App, 320px and desktop)**
   - Setup: run `pnpm dev:app` (or use an isolated App daemon home) and open two disposable Workspace tabs, including one that hosts a document iframe; set the viewport to 320px and then a desktop width.
   - Trigger: switch Workspace tabs with keyboard and pointer; invoke Open in browser and Close on a disposable tab; scroll a hidden-iframe area and the outer page; inspect Terminal chrome in light/dark app themes.
   - PASS observation: the hidden Workspace iframe node and `contentDocument` remain the same object across switches while `display:none` removes it from hit testing; no page-level horizontal overflow; Terminal palette foreground/background remain legible; close/action controls stay independent. FAIL: iframe reload/remount, hidden iframe scroll hit, page overflow, or palette contrast regression.
   - Restore: close the disposable tabs/daemon instance; stop the App.

4. **Static export and CLI path**
   - Setup: run `rm -rf packages/web/dist-ssg packages/web/.vite && pnpm --filter @openspecui/web build:ssg`, then `rm -rf /tmp/openspecui-owner-export && pnpm exec tsx --conditions=development packages/cli/src/cli.ts export -o /tmp/openspecui-owner-export --clean`.
   - Trigger: serve `/tmp/openspecui-owner-export` with a local static server and open `/changes/adopt-ui-sdk-behaviors` plus a `/git` detail route; repeat keyboard/pointer tab activation.
   - PASS observation: export completes with routes generated; static pages render shared tab roles, panel data and Bootstrap data remain in the document, and keyboard/pointer behavior matches live without network mutation authority. FAIL: stale asset references, missing routes, or tabs failing in static mode.
   - Restore: stop the local static server and remove `/tmp/openspecui-owner-export`; no repository files change.

## Loopback Triggers

- The Tabs composition cannot preserve ARIA tablist ownership while keeping each close/action control independently keyboard-reachable and visually associated with its tab.
- The SDK's controlled selection, manual activation, panel retention, render/ref composition, or runtime behavior conflicts with existing route navigation, WebKit iframe isolation, Workspace tab lifecycle, Terminal chrome, reorder, or View Transition handle contracts.
- Preserving current behavior would require duplicate SDK and OpenSpecUI focus/selection owners, undocumented API use, or weakening an existing product contract.
- The resolved React peer graph or Web/App shared-source builds are incompatible after the approved exact dependency pin.

Any trigger returns the work to intake/research and stops production implementation; it is not an invitation to ship a parallel tab system or silently choose another library.

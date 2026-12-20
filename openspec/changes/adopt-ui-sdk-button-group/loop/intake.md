## User Input

> 展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机

## Objective Scope

Continue the evidence-led adoption of Vercel Labs UI SDK (`@ui-sdk/core` plus the React adapter used by the real first-party consumer) for reusable generic component state and interaction behavior. The first two production slices (shared Tabs and shared Switch) are complete and released. This third slice adopts the shared `ButtonGroup` single-select segmented control on the exact existing `0.1.0-beta.26` pin using the stable React `ToggleGroup` / `Toggle` primitives, without changing OpenSpecUI's visual system or domain authority.

## Non-Goals

- No `SegmentedControl` adoption in this slice. Its beta.26 React declarations remain `@experimental`; its `radiogroup` / `radio`, `aria-checked`, arrow-selects, and hidden-radio semantics would replace the existing shared `aria-pressed` button-toggle contract.
- No Dialog, Popover, Tooltip, or ContextMenu migration in this slice. Current research keeps Dialog, Popover, and Tooltip deferred; ContextMenu remains no-go at beta.26 because Menu positioning is still viewport-only and cannot preserve File Explorer's wrapper-boundary clamp.
- No visual redesign of Settings, Environment Global Config, Folder Editor, Schema detail, OPSX Propose, or translation settings.
- No SDK dependency version rotation. npm latest remains `0.1.0-beta.26`, already pinned by both Web SDK packages.
- No SDK ownership of selected value, route changes, settings persistence, schema creation, or other domain mutations. Callers continue to own `value` and apply mutation/lifecycle guards in `onChange`.

## Acceptance Boundary

- The shared Web `ButtonGroup` owner keeps its existing visual geometry, active/inactive/disabled states, layout geometry, option model, and controlled single-select callback contract while delegating toggle group semantics, roving focus, keyboard activation, and disabled-item behavior to `@ui-sdk/react/toggle`.
- The owner gains a required accessible group name (`ariaLabel`); all 12 production callsites in 8 files provide meaningful names. Existing `value`, `options`, and `onChange` call signatures stay intact.
- Existing `aria-pressed` selection semantics remain (`role=group` + button toggles), so the archived 2026-05-08 OPSX invocation contract and existing `folder-editor-viewer` / Storybook assertions stay valid.
- Per-option Base UI Tooltip behavior, including the disabled-trigger wrapper, icon-only accessible names/titles, Terminal tone, and responsive inline containment remain intact.
- Static/SSG safety remains intact; no SDK CSS (`web.css` / `layer.css`) is imported, and Web/App build boundaries are unchanged.
- Final browser walkthrough and visual acceptance remain Owner-owned. Automated component tests and Chromium/Storybook fixtures prepare acceptance evidence only.

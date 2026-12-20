## User Input

> 展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机

## Objective Scope

Continue the evidence-led adoption of Vercel Labs UI SDK (`@ui-sdk/core` plus the React adapter used by the real first-party consumer) for reusable generic component state and interaction behavior. The first production slice (shared Tabs) is complete and released. This second slice evaluates and adopts the shared `Switch` family under the exact `0.1.0-beta.26` pin rotation, without changing OpenSpecUI's visual system or domain authority.

## Non-Goals

- No Dialog, Popover, Tooltip, or ContextMenu migration in this slice. Current research keeps Dialog, Popover, and Tooltip deferred; ContextMenu remains no-go at beta.26 because Menu positioning is still viewport-only and cannot preserve File Explorer's wrapper-boundary clamp.
- No visual redesign of the shared switch, settings rows, Terminal forms, Archive modal, or Verify page.
- No new framework adapter. React remains the only first-party adapter with a real consumer.
- No SDK ownership of caller state, Save/Run mutations, CLI authority, projections, or routing. Consumers continue to own `checked` and apply their own mutation/lifecycle guards in `onCheckedChange`.

## Acceptance Boundary

- The shared Web `Switch` owner keeps its existing public props and visual classes while delegating generic switch state, native form participation, and keyboard/focus semantics to `@ui-sdk/react/switch`.
- Exact beta.26 tarballs and metadata are verified before the workspace pin changes; the two SDK packages remain one exact mutually compatible beta pair.
- The existing Web consumers (Settings, translation settings, Archive modal, OPSX Verify, Terminal command form, Spawn command config) keep their checked state, callbacks, styling, disabled/readOnly guards, and narrow-layout behavior.
- Existing Tabs behavior survives the beta.25 -> beta.26 pin rotation; all existing Tabs tests are re-run.
- Static/SSG safety remains intact; no new head style or global CSS layer is imported without an audit. The SDK's built-in hidden input style is its own inline implementation and introduces no page-level overflow.
- Final browser walkthrough and visual acceptance remain Owner-owned. Automated component tests and browser fixtures prepare acceptance evidence only.

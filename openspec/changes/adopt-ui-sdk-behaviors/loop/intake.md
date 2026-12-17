## User Input

> 展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机

## Objective Scope

Create a staged, evidence-led adoption of Vercel Labs UI SDK (`@ui-sdk/core` plus the framework adapter needed by each actual consumer) for reusable, headless interaction behavior and component primitives. Preserve OpenSpecUI's visual system and improve styles only where needed to make the adopted behavior coherent and accessible.

This first loop establishes the adoption boundary and identifies the first component family through real code, package, and contract comparison. The shared Web `ContextMenu` was the initial candidate, but exact UI SDK beta.25 lacks the custom collision boundary required by its consumers; that family is no-go for this version unless a future SDK adds the capability or the product contract is explicitly changed. Do not ship a parallel menu implementation. Select another component family only where an actual first-party consumer exists and the SDK demonstrates concrete net benefit over the current owner without weakening its contract. If no family qualifies, record the no-go evidence and re-scope before production implementation.

After the pilot, further component families are admitted individually only when a concrete interaction gap or maintenance benefit is evidenced. Use React for the current product UI. Add another framework adapter only when an actual first-party UI consumer needs it; framework support in the SDK is not itself a reason to duplicate or port surfaces.

Interaction state owned by a UI SDK primitive is limited to generic component behavior (open state, active item, focus, selection, keyboard and dismissal). OpenSpec CLI authority, reactive projection lifecycle, transport state, navigation/persistence, mutation lifecycle, Config Guide progression/readiness, and terminal process lifecycle remain owned by their current domain reducers/services and typed contracts.

## Non-Goals

- No repository-wide component rewrite or blanket replacement of Base UI, native HTML controls, or OpenSpecUI components.
- No visual redesign solely to resemble Vercel examples; retain OpenSpecUI tokens, layout/scroll ownership, and responsive behavior.
- No use of UI SDK state as a replacement for domain/business state machines, Server projections, CLI truth, or mutation authorization.
- No adoption of AI SDK UI, Vercel AI Gateway, or model/agent chat transports.
- No immediate Vue/Svelte port. `packages/website` is a separate static Svelte site and is not a reason to introduce shared cross-framework UI dependencies in this loop.
- No dependence on undocumented SDK behavior or mutable `main`; use a reviewed, exact, mutually compatible beta package set and the installed-version docs/tests.

## Acceptance Boundary

- The selected SDK packages, package version, license, beta status, framework adapter boundary, and supported Menu APIs are recorded from primary sources before integration; `@ui-sdk/core` and the React adapter use one exact compatible version.
- The selected first SDK slice is supported by an explicit current-owner/API comparison and a preserve/change/retire contract matrix for every affected production consumer; no existing boundary is silently weakened.
- The selected slice's promised SDK interactions are verified against the exact published package and tested through the real mounted product component, including keyboard/focus/ARIA behaviors only where that family owns them.
- Existing OpenSpecUI visual tokens, host/scroll/layout ownership, responsive behavior, static/live semantics, and any affected theme or palette boundaries remain intact; the selected slice introduces no horizontal overflow.
- SDK testing-harness checks, checked framework/component tests, and browser fixtures prove separate boundaries; SSG rendering remains browser-global-free and existing static routes remain valid when affected.
- Domain authorities remain unchanged: SDK primitives emit component-level interaction intent only through supplied callbacks. Those callbacks may invoke their existing navigation, projection, CLI, Guide, or Terminal lifecycle owners as they do today, subject to the same guards; the SDK itself gains no domain authority and cannot bypass those owners or gates.
- Subsequent SDK adoption is explicitly a sequence of independently reviewed, testable component-family slices; this loop does not claim the whole UI has been migrated. Final browser walkthrough and visual acceptance remain owner-owned.

# Vercel UI SDK adoption boundary

> Research and implementation snapshot: 2026-12-15. Exact public package artifacts inspected and admitted: `0.1.0-beta.25`. This reference records evidence, admitted scope, and adoption rules; it is not approval to replace additional component families.

## Product and package boundary

The target is Vercel Labs UI SDK (`@ui-sdk/core` plus the framework adapter used by an actual consumer), not Vercel AI SDK UI. Its primitives own generic per-component interaction state and behavior; they do not replace OpenSpecUI's domain reducers, Server services, projection lifecycle, or CLI-owned workflow truth.

| Package         | Version         | npm integrity                                                                                                                                           | License metadata |
| --------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `@ui-sdk/core`  | `0.1.0-beta.25` | SHA-1 `68ca3e47a3d8b8e17cf08ca077303d980277ced5`; SRI `sha512-hKF2mFYdD+nzW8j6M38wXeLPWz/EP1D3DsoXN0XEjnRxTXNgTJvoAiL+MOl7xoqMPqMGQAeKx2shNeRB0xh7yg==` | `Apache-2.0`     |
| `@ui-sdk/react` | `0.1.0-beta.25` | SHA-1 `3c23717d5d12e979946dd05929cad0ab498d2887`; SRI `sha512-v6gJ/VvMJRU0ZjKA6NJ5tqICrembZ4WC8VMY+Yzc+SbnWAZvM3WqKs8v1Q9/UqnWdTaGE4Gfdm8OcgPdfJS+cw==` | `Apache-2.0`     |

The React adapter peers include React and React DOM `>=19`, `@types/react >=19.2.10`, and `@ui-sdk/core ^0.1.0-beta.25`. The workspace originally resolved `@types/react@19.2.7`; the adoption raises Web's dev dependency to resolve `19.3.4`, satisfying the SDK peer floor. The exact artifacts were first inspected in isolated temporary directories before installation; the admitted pair is now a Web runtime dependency.

## Ownership model

```text
OpenSpec CLI / Server / domain reducers and services
  └─ workflow truth, Root authority, projections, transport,
     mutation lifecycle, navigation persistence, Guide progression,
     terminal and Workspace process/session lifecycle
       ↓ existing typed state and callbacks
OpenSpecUI component contract
  └─ public props, action callbacks, host/panel ownership,
     layout, visual tokens, theme and palette
       ↓ framework adapter
UI SDK primitive
  └─ generic per-component interaction behavior:
     selection, focus, keyboard, dismissal, accessibility relationships
```

The SDK may emit component-level interaction intent only through supplied callbacks. Those callbacks may invoke their existing domain owners under the same guards; the SDK itself gains no domain authority and cannot bypass those owners.

First-party framework surfaces are distinct: `packages/web` is React 19; `packages/app` reuses selected Web source components; `packages/website` is a separate static Svelte 5 site. No first-party Vue consumer or shared cross-framework component layer is established. Add an adapter only for an actual consumer and a separately proven contract/reuse case.

Current owners to evaluate, not blanket-replace:

- `@base-ui/react`: Accordion, Guide Popover, Select, Store-id Combobox, and Tooltip.
- Installed stable `@base-ui/react@1.3.0` also supplies Menu and ContextMenu and is a required comparator against a beta dependency.
- OpenSpecUI: shared custom Tabs and ContextMenu, plus a controlled native HTML Dialog.
- Domain-owned state machines: navigation controller, Config Guide reducer, realtime projection, Server/CLI, mutation, and terminal/Workspace session lifecycles.

## First slice: shared Tabs (admitted and implemented)

The shared custom `Tabs` owner in `packages/web/src/components/tabs.tsx` is used by Change Overview, OPSX detail, Git detail, Web Terminal, and App Workspaces (the latter through `TerminalTabs`). Before adoption it used ordinary buttons without `tablist`/`tab`/`tabpanel` roles or roving keyboard navigation. Existing tests cover close/action sibling controls, drag reorder, custom selection-indicator geometry, and state-preserving panel order; the App browser fixture covers narrow-width containment and independently rendered controls.

The exact `@ui-sdk/react@0.1.0-beta.25` artifact exports a Tabs primitive with controlled `value`/`onValueChange`, `activation="manual"`, orientation and looping options, `TabsList`/`TabsTab`/`TabsPanel` parts, a custom `render` prop, and panel `keepMounted`. Core declarations specify `tablist`, `tab`, `tabpanel`, selected/control/label relationships, one roving tab stop, Arrow/Home/End navigation, and `Enter`/`Space` activation. Manual activation is the recommended default for route-backed tabs so arrow focus alone does not invoke route/session callbacks.

The Owner approved the Tabs contract on 2026-12-15. The exact beta.25 compatibility fixture passed before dependency installation, and the production wrapper now delegates semantics/focus while retaining per-tab close/action siblings, drag reorder, route/session callbacks, persistent and opt-out-unmounted panels, indicator geometry, bounded scroll, Terminal palette styling, and View Transition handles. `@types/react` resolves to `19.3.4` to satisfy the SDK peer floor. Focused unit and Chromium component evidence are recorded in the active change; final browser walkthrough remains Owner-owned.

## ContextMenu: no-go for beta.25

The shared ContextMenu has five production instances across File Explorer, Terminal, and Config Schema detail. It supports point/element anchors, host and wrapper-boundary props, placement/clamping, outside dismissal, and callback dispatch, but lacks menu roles, roving focus, arrow/Home/End/typeahead, and explicit focus-return tests.

The exact beta.25 Menu adds keyboard/focus behavior and controlled open state, but its collision handling is viewport-only. File Explorer explicitly relies on a wrapper boundary and 12px clamp, so viewport collision is not equivalent. Its default `modal: "pointer"` consumes outside presses unless disabled; trigger/re-click and immediate anchor-unmount lifecycles also differ across consumers. Keeping the old geometry/focus engine beside an SDK menu would create competing owners. Therefore beta.25 Menu is no-go for this family; this is not a rejection of the broader SDK goal. Re-evaluate only if a later SDK release adds a compatible custom collision boundary or the product explicitly changes that contract.

Stable Base UI 1.3.0's ordinary Menu supports `collisionBoundary` and `modal={false}` (point anchors can be adapted with a virtual-element shim). Base UI's ContextMenu primitive is not suitable for the current click-through contract. These are comparator facts, not authorization to switch the long-term goal to Base UI.

## Other candidate observations

- GitFileTree has custom keyboard navigation and direct tests for tree roles/focus, so its current owner is stronger and its incremental benefit is smaller than the Tabs gap.
- The Website's mobile navigation disclosure has open/close, Escape, breakpoint reset, and focus-return behavior, but current public Svelte docs do not establish closed-state hidden/inert behavior or ARIA/focus details. It remains secondary research, not an approved pilot.
- Dialog has many consumers but already delegates key modality/focus behavior to native `<dialog>`, so it needs a stronger net-benefit case.

## Adoption rules

- Admit one component family at a time, with a named production owner, exact current-owner/API comparison, explicit preserve/change contract, spec impact, focused red/green evidence, and independent review.
- Never replace a family solely because an SDK component exists. Do not ship parallel SDK and custom interaction owners.
- Preserve OpenSpecUI tokens, container responsiveness, single scroll ownership, static/live semantics, native-dialog hosting, Terminal palette boundaries, and SSG safety. Audit CSS/layer effects before importing SDK styles.
- Keep CLI/Server truth, Root authority, projection/transport, navigation persistence, Guide progression/readiness, mutation lifecycle, and terminal/Workspace process/session lifecycle outside generic UI primitive authority.
- SDK harness checks, checked mounted component tests, and Chromium browser fixtures prove separate boundaries. Add browser fixtures to the actual CI command. Final browser walkthrough and visual acceptance remain Owner-owned.
- Rebuild SSG after Web rendering/bundle changes and exercise the real CLI export path; never rely on stale outputs. Published dependency/behavior changes require the repository changeset and CI rules.
- Pin exact compatible beta packages and re-check integrity, peers, license metadata, and published declarations for every beta rotation.

## Primary sources

- [Vercel Labs UI SDK repository](https://github.com/vercel-labs/ui)
- [Core concepts](https://ui-sdk.dev/docs/core)
- [Primitive definition](https://ui-sdk.dev/docs/core/build-a-component.md)
- [SDK testing helpers](https://ui-sdk.dev/docs/core/testing.md)
- [React Tabs API](https://ui-sdk.dev/docs/react/components/tabs)
- [React Menu API](https://ui-sdk.dev/docs/react/components/menu.md)
- [Svelte component catalog](https://ui-sdk.dev/docs/svelte/components)
- [npm: `@ui-sdk/core`](https://www.npmjs.com/package/@ui-sdk/core)
- [npm: `@ui-sdk/react`](https://www.npmjs.com/package/@ui-sdk/react)

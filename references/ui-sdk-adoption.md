# Vercel UI SDK adoption boundary

> Research and implementation snapshot: 2026-12-20. Exact public package artifacts currently admitted: `0.1.0-beta.26` (rotated from the `0.1.0-beta.25` Tabs baseline). This reference records evidence, admitted scope, and adoption rules; it is not approval to replace all remaining component families.

## Product and package boundary

The target is Vercel Labs UI SDK (`@ui-sdk/core` plus the framework adapter used by an actual consumer), not Vercel AI SDK UI. Its primitives own generic per-component interaction state and behavior; they do not replace OpenSpecUI's domain reducers, Server services, projection lifecycle, or CLI-owned workflow truth.

| Package         | Version         | npm integrity                                                                                                                                           | License metadata |
| --------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `@ui-sdk/core`  | `0.1.0-beta.26` | SHA-1 `38c93c7682b72470b6b525fd97874d1022df8b93`; SRI `sha512-VP0AQxU2PBtFuVSXFUew4p80KVy0HuQY9rDKTgqO6C3ipRDeVSEsG7gX/nT3pJmm0Lb0ecXF6aJnURHsvcUuqw==` | `Apache-2.0`     |
| `@ui-sdk/react` | `0.1.0-beta.26` | SHA-1 `bc1f04f3779ebc6ef8ce7e4ee47bf6163c07ce20`; SRI `sha512-Msmdanp+He6IDc8A45BkzHRaLkXZ9yi3v4PTxl6/+0WJYcLjhPiTUlFEcYUmUFK0ixP6/TBp07ImihhbWYwuTg==` | `Apache-2.0`     |

History: the first Tabs slice was originally admitted on exact `0.1.0-beta.25` (`@ui-sdk/core` SHA-1 `68ca3e47a3d8b8e17cf08ca077303d980277ced5`, `@ui-sdk/react` SHA-1 `3c23717d5d12e979946dd05929cad0ab498d2887`). Both packages rotate together to `0.1.0-beta.26` with the Switch slice; Tabs contracts are re-tested on the rotated pin.

The React adapter peers include React and React DOM `>=19`, `@types/react >=19.2.10`, and `@ui-sdk/core ^0.1.0-beta.26`. The workspace originally resolved `@types/react@19.2.7`; the Tabs adoption raised Web's dev dependency to resolve `19.3.4`, satisfying the SDK peer floor. Exact artifacts were inspected in isolated temporary directories before workspace installation; the admitted pair is now a Web runtime dependency.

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
- OpenSpecUI: shared SDK-backed Tabs and Switch, plus custom ContextMenu and a controlled native HTML Dialog.
- Domain-owned state machines: navigation controller, Config Guide reducer, realtime projection, Server/CLI, mutation, and terminal/Workspace session lifecycles.

## First slice: shared Tabs (admitted, implemented, released)

The shared custom `Tabs` owner in `packages/web/src/components/tabs.tsx` is used by Change Overview, OPSX detail, Git detail, Web Terminal, and App Workspaces (the latter through `TerminalTabs`). Before adoption it used ordinary buttons without `tablist`/`tab`/`tabpanel` roles or roving keyboard navigation. Existing tests cover close/action sibling controls, drag reorder, custom selection-indicator geometry, and state-preserving panel order; the App browser fixture covers narrow-width containment and independently rendered controls.

The exact `@ui-sdk/react` Tabs primitive exports controlled `value`/`onValueChange`, `activation="manual"`, orientation and looping options, `TabsList`/`TabsTab`/`TabsPanel` parts, a custom `render` prop, and panel `keepMounted`. Core declarations specify `tablist`, `tab`, `tabpanel`, selected/control/label relationships, one roving tab stop, Arrow/Home/End navigation, and `Enter`/`Space` activation. Manual activation is the recommended default for route-backed tabs so arrow focus alone does not invoke route/session callbacks.

The Owner approved the Tabs contract on 2026-12-15. The exact beta.25 compatibility fixture passed before dependency installation, and the production wrapper now delegates semantics/focus while retaining per-tab close/action siblings, drag reorder, route/session callbacks, persistent and opt-out-unmounted panels, indicator geometry, bounded scroll, Terminal palette styling, and View Transition handles. `@types/react` resolves to `19.3.4` to satisfy the SDK peer floor. Tabs shipped in `24.0.1` (PR #345, release `24.0.1`).

## Second slice: shared Switch (implemented on beta.26)

`packages/web/src/components/switch.tsx` is the shared on/off control with **9 production call sites across 6 files** (Settings, translation settings, Archive modal, Verify, Terminal command form, and Spawn command config). Before adoption it was a hand-written controlled `<button role="switch">` plus a conditional `input type="hidden"`; `required` on that hidden input could not participate in native constraint validation, and there was no form reset/controller/state semantics.

The exact `@ui-sdk/react@0.1.0-beta.26` Switch exports a root `<button type="button" role="switch">` plus a `SwitchThumb` slot and a hidden native checkbox that participates in forms. It provides controlled/uncontrolled `checked` state, `required`, `readOnly`, `disabled`, `name`/`value`/`form`, native form reset, ARIA checked/required/read-only/disabled attributes, Space activation, and Enter form-submission semantics.

Compatibility fixture (isolated React 19.2.0 + jsdom 25.0.1, exact beta.26 tarballs, before workspace pin): root button/id/aria/classes and thumb class preserved; hidden native checkbox with required validation; checked-only FormData; controlled click, wrapping-label activation, focus/blur callbacks, readOnly, and disabled guards all passed. The implementation maps existing props onto the SDK primitive while preserving the shared classes, controlled `checked` ownership, callbacks, and consumer layouts. It does **not** import SDK `web.css`/`layer.css`.

Explicit behavior change from the old wrapper: Space/click/label toggle; **Enter submits the enclosing form and never toggles** (SDK switch contract; WAI-ARIA switches use Space for toggling); unchecked named switches submit nothing (native checkbox rather than hidden empty-string input); `aria-required` appears; `aria-disabled` appears on disabled root. No production call site currently supplies `name`.

## ContextMenu: no-go for beta.25 and beta.26

The shared ContextMenu has production instances in File Explorer, Terminal, and Config Schema detail (6 call sites / 3 files). It supports point/element anchors, host and wrapper-boundary props, placement/clamping, outside dismissal, and callback dispatch, but lacks menu roles, roving focus, arrow/Home/End/typeahead, and explicit focus-return tests.

The exact beta.26 Menu adds keyboard/focus behavior (and an outside-press focus refinement), but its collision handling remains viewport-only: `PositionProps` exposes `collisionPadding` only and no `collisionBoundary`/wrapper boundary. File Explorer relies on a wrapper boundary and 12px clamp, so viewport collision is not equivalent. Its default `modal: "pointer"` consumes outside presses unless disabled; trigger/re-click and immediate anchor-unmount lifecycles also differ across consumers. Keeping the old geometry/focus engine beside an SDK menu would create competing owners. Therefore beta.26 Menu remains no-go for this family; this is not a rejection of the broader SDK goal. Re-evaluate only if a later SDK release adds a compatible custom collision boundary or the product explicitly changes that contract.

Stable Base UI 1.3.0's ordinary Menu supports `collisionBoundary` and `modal={false}` (point anchors can be adapted with a virtual-element shim). Base UI's ContextMenu primitive is not suitable for the current click-through contract. These are comparator facts, not authorization to switch the long-term goal to Base UI.

## Other candidate observations (2026-12-20)

- Dialog: 21 production calls / 16 files (including 4 App files) on a controlled native `<dialog>` owner with `showModal`/`close`, `onDismissRequest`, `.openspec-dialog` styling, View Transition shell rules, and Select's `closest('dialog')` portal ownership. SDK Dialog is a top-layer custom popup, not native `<dialog>`; migration would violate existing native-dialog hosting and break coupled styling/portal behavior for little gain. Deferred/no-go for now.
- Popover: Base UI Popover is used in Config Guide presentation only (one owner) alongside the custom SVG spotlight mask and Guide reducer. SDK Popover offers anchoring/focus/dismissal/controller but replacing the stable Guide surface has high regression risk and no dependency reduction (Base UI remains for Select/Combobox/Accordion). Deferred.
- Tooltip: Base UI Tooltip wrapper has 41 production calls / 19 files and covers disabled-trigger wrapping and focus/hover display. SDK Tooltip adds label/description resolution, touch toggle, shortcut, and controller, but there is no concrete current failure; full replacement is deferred.
- GitFileTree has custom keyboard navigation and direct tests for tree roles/focus, so its current owner is stronger than the Tabs gap.
- The Website's mobile navigation disclosure has open/close, Escape, breakpoint reset, and focus-return behavior, but current public Svelte docs do not establish closed-state hidden/inert behavior or ARIA/focus details. It remains secondary research, not an approved pilot.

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
- [React Switch API](https://ui-sdk.dev/docs/react/components/switch)
- [React Menu API](https://ui-sdk.dev/docs/react/components/menu.md)
- [React Dialog API](https://ui-sdk.dev/docs/react/components/dialog)
- [React Popover API](https://ui-sdk.dev/docs/react/components/popover)
- [React Tooltip API](https://ui-sdk.dev/docs/react/components/tooltip)
- [Svelte component catalog](https://ui-sdk.dev/docs/svelte/components)
- [npm: `@ui-sdk/core`](https://www.npmjs.com/package/@ui-sdk/core)
- [npm: `@ui-sdk/react`](https://www.npmjs.com/package/@ui-sdk/react)

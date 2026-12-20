## Research Findings

### Exact beta.26 evidence

- npm latest for both SDK packages is `0.1.0-beta.26` (higher than the repo's previous `0.1.0-beta.25` pin).
- `@ui-sdk/core@0.1.0-beta.26`: license Apache-2.0; SHA-1 `38c93c7682b72470b6b525fd97874d1022df8b93`; SRI `sha512-VP0AQxU2PBtFuVSXFUew4p80KVy0HuQY9rDKTgqO6C3ipRDeVSEsG7gX/nT3pJmm0Lb0ecXF6aJnURHsvcUuqw==`.
- `@ui-sdk/react@0.1.0-beta.26`: license Apache-2.0; SHA-1 `bc1f04f3779ebc6ef8ce7e4ee47bf6163c07ce20`; SRI `sha512-Msmdanp+He6IDc8A45BkzHRaLkXZ9yi3v4PTxl6/+0WJYcLjhPiTUlFEcYUmUFK0ixP6/TBp07ImihhbWYwuTg==`.
- React adapter peers: `react >=19`, `react-dom >=19`, `@types/react >=19.2.10`, `@ui-sdk/core ^0.1.0-beta.26`. Web already resolves `@types/react@19.3.4`, so no new peer change is required.
- beta.26 exports the same Switch/Popover/Tooltip/Dialog/Menu/Tabs entries as beta.25; it adds Stepper and includes Menu outside-press focus changes. Switch/Popover/Tooltip/Dialog public React declarations are unchanged; Tabs public declarations only add an internal `revealSelected` member. Public behavior changes are therefore re-verified through the existing suites.

### Candidate review (2026-12-20)

| Family             | Current owner and usage                                                                                                                                                            | Beta.26 contract                                                                                                                                                     | Decision                                                                                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Switch             | custom `packages/web/src/components/switch.tsx`; 9 production calls / 6 files (Settings, translation settings, Archive modal, Verify, Terminal command form, Spawn command config) | `@ui-sdk/react/switch`: `Switch` button + `SwitchThumb`, hidden native checkbox for form submission/required/reset, disabled/readOnly/form/controller/ARIA semantics | **Adopt as second slice.** Hand-rolled current owner has a hidden `type=hidden` input that cannot participate in native constraint validation; SDK supplies real form/required/state semantics with bounded call-site impact. |
| Dialog             | custom native `<dialog>` in `dialog.tsx`; 21 production calls / 16 files including App                                                                                             | SDK Dialog is top-layer custom popup, not native `<dialog>`                                                                                                          | **No-go for now.** Replacing native dialog hosting would break `dialog.openspec-dialog` styling, View Transition rules, and Select's `closest('dialog')` portal ownership.                                                    |
| Popover            | Base UI Popover only in Config Guide presentation; own spotlight/mask/Guide reducer                                                                                                | SDK Popover has anchor/focus/dismissal/controller features                                                                                                           | **Defer.** Single sensitive Guide surface with existing stable owner; no concrete gap worth regression risk.                                                                                                                  |
| Tooltip            | Base UI Tooltip wrapper; 41 production calls / 19 files                                                                                                                            | SDK Tooltip adds label/description, toggleable, shortcut, controller                                                                                                 | **Defer.** Existing stable owner works; no concrete defect and wide replacement surface.                                                                                                                                      |
| ContextMenu / Menu | custom ContextMenu; 6 production calls / 3 files; wrapper boundary + 12px clamp                                                                                                    | beta.26 Menu adds keyboard/typeahead/focus behavior but `PositionProps` still has only viewport `collisionPadding`; no `collisionBoundary`                           | **Maintain no-go.** File Explorer wrapper-boundary clamp cannot be preserved; no parallel menu owner.                                                                                                                         |

### Exact beta.26 Switch compatibility fixture (isolated, before workspace pin change)

Downloaded the exact tarballs and mounted the React component with React 19.2.0 + jsdom 25.0.1. Fixture results:

- Root is `<button type="button" role="switch">` with id, aria-label, aria-checked, aria-required, and caller classes; `SwitchThumb` is a child span with caller classes. Hidden native checkbox is an `aria-hidden="true"`, `tabindex="-1"`, visually clipped input sibling after the button.
- Required form validation: unchecked required switch makes `form.checkValidity() === false` and `valueMissing === true`; after clicking it becomes valid; `FormData` contains the checked value (`on` default) only when checked.
- Controlled click, wrapping label click, focus/blur forwarding, readOnly (`aria-readonly=true`, focusable, no change), and disabled (`disabled` + `aria-disabled=true`, no change) all pass.
- Enter key contract from shipped beta.26 docs is explicit: **Space toggles; Enter submits the form and never toggles.** This differs from the old button wrapper where Enter toggled; it is recorded as an explicit preserve/change item and covered by Chromium evidence.
- The fixture resides outside the repo and is not a workspace dependency; exact packages are installed in the worktree only after this proof.

## Preserve / Change / Retire Matrix

- Preserve: public `SwitchProps` (`checked`, `onCheckedChange`, `ariaLabel`, `id`, `name`, `required`, `disabled`, `readOnly`, `onBlur`, `onFocus`, `className`, `thumbClassName`), root button/thumb visual classes and geometry, controlled state ownership, callbacks, consumer layouts, ids/label associations, and all existing Switch consumers.
- Adopt/change: internal state and keyboard/form behavior comes from `@ui-sdk/react/switch`; native hidden checkbox participates in forms and required validation; `aria-required` is emitted; unchecked named controls submit nothing; Enter submits enclosing form and does not toggle (Space/click/label toggle). SDK data attributes and `aria-disabled` appear on the root.
- Retire: the hand-written `toggle` guard and manual hidden input implementation in `switch.tsx`; no duplicate keyboard or form owner remains.
- Pin rotation: both `@ui-sdk/core` and `@ui-sdk/react` move together from `0.1.0-beta.25` to exact `0.1.0-beta.26`; Tabs regression must be re-run.

## Verification Strategy

1. Compatibility fixture above before workspace dependency installation.
2. Unit tests first against the old owner (red): native checkbox/required validation and `aria-disabled` assertions fail on baseline.
3. Implement the wrapper over `@ui-sdk/react/switch`; green unit tests cover controlled toggle, visual classes, native form required/checked-only submission, readOnly/disabled, focus/blur, id, and label activation.
4. Chromium fixture covers Space toggle + hidden checkbox sync, required form validity/label activation, Space vs Enter form contract; register it in `packages/web` `test:browser:ci`.
5. Re-run Tabs unit/Chromium contracts on beta.26, related Terminal/Settings consumers, then full focused/full gates, clean SSG rebuild + real CLI export, independent review.
6. Add `.changeset/adopt-ui-sdk-switch.md`; archive only after PR merge; release requires Owner confirmation per repository Manager Mode.

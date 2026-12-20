---
'@openspecui/web': patch
'openspecui': patch
---

Adopt the `@ui-sdk/core` and `@ui-sdk/react` `Switch` primitive at `0.1.0-beta.26` for the shared settings and command-option control. Switch now delegates native form participation, required validation, read-only/disabled state, and Space/pointer/label keyboard semantics to the SDK while preserving the existing button/thumb styling, controlled callbacks, ids, and consumer state ownership. Rotate the Web SDK pins from `0.1.0-beta.25` to `0.1.0-beta.26`. Visible behavior changes: pressing Enter now submits the enclosing form without toggling (Space, click, and label activation toggle); unchecked named switches submit nothing through the native hidden checkbox.

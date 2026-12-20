---
'@openspecui/web': patch
'openspecui': patch
---

Adopt the stable `@ui-sdk/react` `ToggleGroup` and `Toggle` primitives at `0.1.0-beta.26` for the shared single-select `ButtonGroup`. The group now exposes a named `role="group"` with one roving tab stop and arrow-key focus while preserving native toggle buttons with `aria-pressed`, existing tone/presentation visuals, icon-only names, and per-option Tooltips. All call sites provide an accessible group label; active re-clicks no longer re-emit `onChange`, and disabled options use `aria-disabled` while remaining arrow-focusable and inert.

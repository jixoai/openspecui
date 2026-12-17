---
'@openspecui/web': patch
'openspecui': patch
---

Adopt the @ui-sdk/core and @ui-sdk/react Tabs primitive for the shared Web/App tab widget while preserving existing route, Terminal, and Workspace behavior. Shared tabs now expose tablist/tab/tabpanel semantics, linked panels, and manual roving keyboard focus (Arrow/Home/End move focus without selecting; Enter/Space and pointer activation select), while keeping close and tab-local actions as independently reachable siblings, drag reorder, persistent/opt-out panel lifetimes, selection-indicator geometry, bounded horizontal scrolling, Terminal palette styling, and existing callbacks/handles. Raise Web's @types/react resolution to satisfy the SDK peer floor.

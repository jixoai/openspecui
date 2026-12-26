---
'@openspecui/core': patch
'openspecui': patch
---

Rotate the pinned OpenSpec CLI to 2.4.2 inside the unchanged `>=2.4.0 <2.5.0` v24 window (7 upstream commits; command surface and Agent contract byte-identical, so no production projection logic or decoder change). The generator staleness baseline moves to `2.4.2`, and the default cleanup `replacementLabel` fallback rotates from `OpenSpec 1.15 Agent delivery` to `OpenSpec 2.4 Agent delivery` (asserted in tests). The pinned fixture matrix now also proves the 2.4.2 Explore skill reference delivery: project and global `init` write `references/create-change.md` and `references/project-recovery.md` beside `openspec-explore/SKILL.md` with `metadata.references`, missing references appear as `add` rows in the update dry-run plan on the matching scope, a settled update restores them, and the 2.4.0 floor lacks the files. The catalog capture script follows the pinned `skills@1.10.1` dependency (catalog output unchanged), and current-pin truth surfaces, fixture samples, typecheck lanes, and stale line comments rotate together.

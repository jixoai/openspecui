---
'@openspecui/core': major
'openspecui': major
---

OpenSpecUI 23: adapt to OpenSpec CLI 2.3.x as a new single-series line (`>=2.3.0 <2.4.0`). The major encodes
the admitted CLI major+minor (`1.7 -> 7`, `1.17 -> 17`, `2.3 -> 23`), following every prior release line.
Everything below the floor — the whole 1.x history and the 2.0–2.2 lines — plus `>=2.4.0` and every prerelease
are blocked by default.

Upstream 2.0 is a **declared breaking release** that changes the physical artifact model this product
projects, so this line rewrites the Agent delivery model rather than rotating constants: skills move from one
copy per project per tool to one shared copy in `~/.agents/skills/` with per-tool links (plain copies where
links cannot be made), command files stop being generated entirely, `delivery` retires (still accepted so older
configs keep working, but it changes nothing), and Amazon Q Developer retires with a `kiro` successor and
`.amazonq/` cleanup. Separately, 2.1 nearly doubles the inventory: the admitted 2.3.0 tool list is 87 entries
(49 registry-declared plus 38 supplied by the `skills@1.9.0` installer catalog), against 50 on the 1.17 line.

`lifecycle` is a new top-level command group with a nested `actions` subcommand: it resolves which named
in-project actions attach to workflow hooks and answers typed JSON with `invalid_lifecycle_config` /
`invalid_lifecycle_hook` failures, while `instructions create|apply|archive` gains an optional matching
`lifecycle` member. Two consumed decoders widen because real 2.3.0 payloads otherwise fail to decode and read
as "no evidence": `validate --all` gains a `config` item type with a matching summary bucket, and
`update --dry-run` grows its note-code enum to six values.

The pinned fixture matrix moves to `@fission-ai/openspec@2.3.0` (`openspec-cli-2`), the retained 1.17.0
executable becomes the below-admitted boundary, and the reference pin guard now asserts the exact commit
instead of a `describe` prefix — a v2.3.0 checkout previously satisfied the `v1.17.` prefix, so the flagship gate
was green across a major boundary. Root `engines.node` moves to `>=22.20.0` to track the pinned package
(contributor requirement; published packages declare no `engines`).

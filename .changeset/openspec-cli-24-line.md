---
'@openspecui/core': major
'openspecui': major
---

OpenSpecUI 24: adapt to OpenSpec CLI 2.4.x as a new single-series line (`>=2.4.0 <2.5.0`). The major
encodes the admitted CLI major+minor (`1.7 -> 7`, `1.13 -> 13`, `1.17 -> 17`, `2.3 -> 23`, `2.4 -> 24`),
following every prior release line. Everything below the floor — the whole 1.x history and the 2.0–2.3
lines — plus `>=2.5.0` and every prerelease are blocked by default.

The floor stays at `2.4.0` rather than the pinned `2.4.1`, following the `1.16.0`/`1.16.1` precedent, but
**2.4.0 is not a subset of 2.4.1** and the difference is recorded rather than smoothed over:

- In **2.4.0**: `UpdatePlan.asks`, the `preset` metadata form (`schema` or `preset` required), the
  `store: { id, checkout }` pointer, lifecycle `presets`, and `root.binding`.
- In **2.4.1 only**: `UpdatePlan.globalSkills` with per-file `edit` classification (and its
  `GlobalSkillChange` machinery), plus `init --scope project` persisting `skillsScope: project`.
  An absent `globalSkills` on a 2.4.0 session is therefore _unobserved_, never "no machine-wide write".

Six consumed contracts are repaired rather than rotated:

1. `update --dry-run --json` gains a **required** `asks` (2.4 always emits it) and an optional
   `globalSkills` object. The Config Agents preview renders both as evidence and neither gates the real
   update/repair command.
2. `.openspec.yaml` may declare `preset:` instead of `schema:`. A preset-only document stops being an
   "unusable metadata" defect, and a preset's schema — which `openspec schemas --json` never enumerates —
   degrades with **distinct** preset evidence instead of the generic unavailable-schema warning.
3. `store:` reads **and writes** both forms. The write path previously accepted only a bare id, so saving
   any Project Binding edit in a project that declared `{ id, checkout }` silently flattened the
   declaration; the payload, the writer, and the UI draft now carry and preserve the checkout kind.
4. `preset` rides `status --json`, `instructions apply|archive|create`, per-artifact `instructions`, and
   `new change`, and `root.binding` rides every root output. Our payload rebuilds were explicit object
   literals without those members, so they are now typed optional facts and copied through.
5. `lifecycle actions --json` gains the per-scope optional `presets`, in both the `hooks` and `--at`
   shapes, with an `error` variant for an unusable preset. Absent stays absent.
6. `projectKeepsOwnSkills` reads YAML and both `config.yaml`/`config.yml`, matching what upstream writes.

Read paths now require network for any uncached linked preset (`preparePresetsForRoot` runs for every
command except `doctor`/`preset`, with a 120 s git budget) and a broken link exits 1 with
`preset_link_invalid`. That is CLI-owned behavior; OpenSpecUI keeps failing closed and surfaces the CLI's
own code rather than fabricating an empty list.

`openspec preset add|update|extract` has no `--json` contract and stays out of scope. `store bind|unbind`
**does** have one, so its projection is deferred on mutation-authority grounds — not for absence of a
contract.

The Agent registry rotates to series `'2.4'` with `'2.3'` joining the provenance union. Upstream's tool
inventory is unchanged in this range, so the 87 admitted entries carry forward. Generator staleness rotates
to the `2.4.1` baseline.

The pinned fixture matrix moves to `openspec-cli-24` (2.4.1) as the positive line, `openspec-cli-23`
(2.3.0) as the below-admitted boundary, and `openspec-cli-240` (2.4.0) as the line's own floor — the
executable that proves which members 2.4.0 does _not_ emit. The reference pin guard now asserts the exact
commit `28818247`; its stale `1cd87c4e` constant had left the flagship gate red.

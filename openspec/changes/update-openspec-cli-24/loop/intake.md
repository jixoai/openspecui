<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. Record what the v2.3.0 -> v2.4.1 rotation actually is, with measured numbers.
2. Separate the surfaces we must project from the ones the CLI owns alone.
3. Name the detection defect that hid v2.4.0/v2.4.1 for a cycle, so it is not repeated.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

# Intake — OpenSpec CLI 2.4.1 (new minor line, admitted as a new major)

## What the rotation is

`v2.3.0` (`1cd87c4e`) → `v2.4.1` (`28818247`): 16 upstream commits, 59 files, `src/` **+4624 / −633**.
`src/index.ts` and `docs/agent-contract.md` are byte-identical; the command surface is registered in
`src/cli/index.ts`, which **did** change: `preset add|update|extract`, `store bind|unbind`, and new
`--force` semantics for `init`/`update`.

Two releases landed in the range: `v2.4.0` (`ba2f20bb`) and `v2.4.1` (`28818247`).

## Admission decision

OpenSpecUI **24**, window `>=2.4.0 <2.5.0`, single series, on a **new major** per the
one-line-per-series cadence (`2.4 -> 24`). The floor is 2.4.0 rather than 2.4.1 because 2.4.0 already
ships every projected contract; 2.4.1 is an in-window patch, and rejecting 2.4.0 would be a gate
change.

This is *not* a constant rotation, even though no command was removed:

1. `update --dry-run --json` — the one CLI surface OpenSpecUI renders — gains a **required** boolean
   `asks` and an **optional** `globalSkills` object. Our `CliUpdatePlanSchema` (`passthrough`) decodes
   without them today, so the Config Agents preview silently loses "an interactive update would ask"
   and every machine-wide skill write.
2. `.openspec.yaml` may now declare **`preset:`** instead of `schema:`; `schema` is optional. Our
   `parseOpsxEntityMetadata` treats "no schema string" as an unusable-metadata warning, so a
   preset-linked change would render as a defect.
3. `openspec/config.yaml` `store:` accepts **`{id, checkout}`**. Our `ProjectBindingStore` reads any
   non-string as `invalid`/`store-not-string`.
4. `doctor` root health gains **`binding`** (dedicated store checkout), which the Root Context/Doctor
   surface does not present.
5. `lifecycle actions --json` gains a **`presets`** sibling; our schema has no member for it.

## The detection defect

The previous round concluded "no new tag" from an ordinary `git fetch origin --tags`. That command does
**not** refresh an existing tag refspec, so `v2.4.0`/`v2.4.1` never appeared locally while npm
`latest` was already `2.4.1`. Detection now requires `git fetch --tags --prune --force` **and** an
independent check (`npm view @fission-ai/openspec dist-tags.latest` or `git ls-remote --tags`).

## Deliverable

A new release line (OpenSpecUI 24) with the six consumed-contract repairs above, the 2.4 Agent registry
series, the fixture matrix rotation (positive `openspec-cli-24`, boundary `openspec-cli-23`), living-spec
deltas, README/AGENTS truth, and the 24.0.0 release. `preset *` and `store bind/unbind` are recorded as
CLI-owned, out of scope (no typed contract exists upstream).

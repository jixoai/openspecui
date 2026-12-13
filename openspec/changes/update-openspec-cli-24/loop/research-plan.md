<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. Slice so identity lands first and every later slice builds on a green matrix.
2. Give each slice a mechanically checkable green gate and a named red point.
3. Keep the CLI-owned surfaces out of scope explicitly rather than incidentally.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

# Research plan — v24 line

## Slices

1. **S1 — production window (serial first).** `openspec-compat.ts`: target major 24, series `'2.4'`,
   min/target/recommended `2.4.0`…`2.4.1`, range `>=2.4.0 <2.5.0`, next-series `2.5.0`, tag pattern
   `v2.4.*`. `agent-delivery-registry.ts`: series `'2.4'`, `'2.3'` joins the provenance union;
   `parseOpenSpecCliSeries` admits 2.4.x. `tool-init-state.ts`: generator baseline `'2.4.1'`.
2. **S2 — update plan contract.** `CliUpdatePlanSchema`: `asks: z.boolean()` (required — 2.4 always
   emits it) and `globalSkills: z.object({write: 'definite'|'possible', toolSelectionPending?: true,
   changes: [{path, action, tool?…, edit: 'clean'|'edited'|'unknown'}]}).optional()`. Web preview renders
   `asks` as a direct-plane row and `globalSkills.changes` as its own section.
3. **S3 — change metadata preset (identity ≠ loadable schema).** `parseOpsxEntityMetadata` reads
   `preset` when `schema` is absent, so a preset-only document stops being reported as unusable.
   `ParsedEntityMetadata` / `OpsxEntityDetail` gain `presetName`. **Identity is not enough to bind
   artifacts:** the preset's schema lives inside the linked collection, and `openspec schemas --json`
   scans only project/user/package dirs (`listSchemasWithInfo`), so a preset schema is *not* listed and
   `schema which <name>` answers "not found". Upstream therefore reports the preset's schema name
   *beside* `preset` (`ChangeStatus.preset`, `ArtifactInstructions.preset`). This line does not build a
   preset-schema loader (that is a new cross-layer projection over a CLI-owned collection); instead a
   preset-linked change SHALL degrade with **distinct** evidence — "schema comes from preset X, artifact
   binding unavailable locally" — never the generic "schema is not available" warning, and never a
   fabricated request to `schemas --json`.
4. **S3b — `preset` on the CLI payloads we rebuild.** `preset` rides `status --json` (single and batch),
   `instructions apply|archive|create --json`, `instructions <artifact> --json`, `new change --json`, and
   `root.binding` rides every `toRootOutput`. Our rebuilds are explicit object literals
   (`projectWorkflowStatus`) and `ChangeStatusSchema` / `ApplyInstructionsSchema` /
   `ArchiveInstructionsSchema` / `ArtifactInstructionsSchema` have **no** `preset` and no
   `.passthrough()`, so the member is dropped twice. They gain optional `preset`/`binding`; absent stays
   absent.
4. **S4 — project binding store map form (read *and* write).** `ProjectBindingStore` admits
   `{state: 'declared', id, checkout: 'shared'|'dedicated'}`; the string form keeps
   `checkout: 'shared'`. `store-not-string` becomes `store-not-id-or-map` for shapes that are neither.
   **The write path must not flatten the declaration:** `ProjectBindingUpdateSchema.store` is
   `z.string()` today, and `writeProjectBindingConfig` → `updateProjectBindingContent` does
   `document.set('store', value)`, so a user saving any Project Binding edit in a project that declares
   `{id, checkout: dedicated}` silently rewrites it to the bare id and destroys the checkout request.
   The update payload SHALL accept `{id, checkout?}` and SHALL preserve the existing checkout kind when
   only the id is re-saved; the UI draft carries the checkout kind beside the id.
5. **S5 — root binding + lifecycle presets.** `CliRootSchema` gains optional `binding` (it rides every
   root output, not only doctor); `CliDoctorRootSchema` inherits it.
   `CliLifecycleActionsSchema`/`CliLifecycleHookActionsSchema` gain optional `presets` — conditional
   upstream (`linkedPresetNames().length > 0`), and a preset with no lifecycle is dropped from the list,
   so absent-vs-empty must stay distinguished. Config/Context present `binding` as evidence, never as a
   mutation lever.
6. **S6 — fixture matrix + living specs + READMEs + governance + changeset.**

## Boundary discriminators (to be measured on the pinned binary, then fixtured)

1. **`asks` presence.** `update --dry-run --json` on a project whose global skills have an edit answers
   `asks: true` and a `globalSkills` object; the same command with `--force` answers `asks: false`.
   2.3.0 never emits either key.
2. **Preset-only metadata.** A change with `.openspec.yaml` `{preset: <name>}` (no `schema`) validates
   on 2.4.1 and is rejected by `2.3.0` change-metadata rules.
3. **Store map form.** `store: {id, checkout: dedicated}` resolves a bound checkout on 2.4.1 and is an
   invalid pointer on 2.3.0.
4. **Lifecycle presets.** A project with a linked preset that declares lifecycle actions answers
   `presets: [{name, hooks}]` (list shape) / `{name, actions}` (`--at` shape) on 2.4.x; 2.3.0 has no such
   member. Setup is a **local folder** collection (`presets: [{path, use}]`), no git and no network,
   but the authored `lifecycle` must use the resolved model the CLI validates (`triggers[].on` plus
   `triggers[].action`/`mode`), not the intuitive one. The fixture also supplies
   `schemas/<name>/schema.yaml`, because the preset's schema is not visible through `schemas --json`. 
5. **skillsScope persistence (a 2.4.1 patch proof, not a series proof).** `init --scope project` writes
   `skillsScope: project` on **2.4.1**; measured **absent on 2.4.0 and 2.3.0**. The discriminator
   therefore separates 2.4.1 from everything below including its own line's floor, and is recorded as
   such. Our reader keeps the `.openspec-target` marker branch first, so a real project-scope install is
   detected by the marker regardless; the config branch additionally needs YAML parsing and
   `config.yml`, which this line fixes.

## Red/green discipline per slice

- S2 red point: decoding a real 2.4.1 plan with `asks`/`globalSkills` present throws
  `unrecognized_keys`-free but loses the values under today's schema (guarded passthrough drops them);
  the red fixture asserts the values survive, so it fails before the schema widens.
- S3 red point: a preset-only metadata fixture yields the "no usable schema" warning today.
- S4 red point: the map form reports `state: 'invalid'` today.
- S5 red points: `presets` and `binding` are absent from the typed decode today.

## Out of scope (CLI-owned this line)

- `openspec preset add|update|extract` — no `--json` contract exists upstream.
- `openspec store bind|unbind` typed projection — mutation authority, tracked as a candidate.
- `config path|list|get` performance refactor — same shapes, not a consumed contract.

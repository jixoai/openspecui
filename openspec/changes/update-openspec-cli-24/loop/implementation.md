<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. Name the production owner for every slice, so the diff review has a checklist.
2. Record the measured discriminators before any production edit, so fixtures are evidence not guesses.
3. Keep the CLI-owned surfaces listed as deliberate non-work.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

# Implementation notes — v24 line

## Owner map

| Slice | File(s) | Why |
| --- | --- | --- |
| S1 | `packages/core/src/openspec-compat.ts` | The single source of the admitted window, series, ranges, and tag pattern |
| S1 | `packages/core/src/agent-delivery-registry.ts` | Series union, `parseOpenSpecCliSeries`, provenance union |
| S1 | `packages/core/src/tool-init-state.ts` | Generator staleness baseline |
| S2 | `packages/core/src/cli-contracts/workflow.ts` | `CliUpdatePlanSchema` |
| S2 | `packages/web/src/components/config/agent-integrations-command-dialog.tsx` | Plan preview presentation |
| S2 | `packages/server/src/router.ts` | `updatePlanPreview` already forwards `force`; no change expected |
| S3 | `packages/core/src/opsx-entity.ts` | `parseOpsxEntityMetadata` / `ParsedEntityMetadata` — the one parser; `adapter.ts:418` and `opsx-entity.ts:204` both consume it, so the preset branch lands once |
| S4 | `packages/core/src/planning-config.ts` | `ProjectBindingStore` + diagnostics **and** `ProjectBindingUpdateSchema` / `updateProjectBindingContent` |
| S4 | `packages/server/src/planning-config-service.ts` | `writeProjectBindingConfig` forwards the update unchanged; it must forward the checkout kind |
| S4 | `packages/web/src/components/config/project-binding-section.tsx` | Draft payload `store: storeId.trim() \|\| null` currently sends a bare id |
| S5 | `packages/core/src/cli-contracts/store.ts` | `CliDoctorRootSchema` |
| S5 | `packages/core/src/cli-contracts/workflow.ts` | lifecycle `presets` members |
| S6 | `references/openspec-2.4.1-report.md`, `README.md`, `README-zh.md`, `packages/cli/README.md`, `AGENTS.md`, `.changeset/*` | Truth surfaces |

## Measured facts (pinned 2.4.1, before production edits)

- `update --dry-run --json` prints `{changes, notes, failures, asks, globalSkills?}` — `asks` is always
  present (`src/cli/index.ts:374` prints the plan object verbatim).
- `globalSkills` is spread only when a plan has machine-wide skill writes
  (`...(this.globalPlan && { globalSkills: this.globalPlan })`), so absence means "no machine-wide
  write", never `{write: 'definite', changes: []}`.
- `asks` is `false` with `--force` and with a non-interactive run that reaches no prompt; a dry run
  sets `asks = true` when it *would* have prompted (`shouldPrompt()`).
- `.openspec.yaml` metadata: `schema` optional, `preset` optional, `schema or preset` required
  (`superRefine`). Error code family is `preset_*`.
- `store:` pointer accepts `<id>` or `{id, checkout: 'shared' | 'dedicated'}`; `readStorePointer`
  parses strictly (`.strict()`) so an unknown key inside the map is an invalid pointer.
- `doctor` root health gains `binding?: string`; `lifecycle actions --json` gains `presets` on both
  shapes (project scope `{name, hooks}` / per-hook `{name, actions}` or `{name, error}`).
- `init --scope project` persists `skillsScope: project` through `rememberProjectSkillsAndReport`, and
  a switch back to global clears it (`forgetProjectSkills`) — our reader's `/^skillsScope:\s*project\s*$/m`
  matches the written `skillsScope: project` scalar.

## Explicitly not touched

`src/index.ts`, `docs/agent-contract.md`, `src/core/config.ts`, `src/core/profiles.ts`, and
`src/core/command-generation/` are all outside the diff, so no tool inventory, profile, or
command-generation code changes.

## Inline-review finding (Codex channel unavailable, 2026-12-13)

The Codex review channel could not execute: `codex exec --sandbox read-only` looped on
`ERROR: Reconnecting... waiting for network` for two attempts (including a one-line probe), and warned
`Model metadata for gpt-5.2-codex not found`. The second channel therefore ran inline against the same
eight questions; its material finding is recorded as S4 above:

- **HIGH — the write path silently destroys the declaration.** `ProjectBindingUpdateSchema.store` is
  `z.string().min(1).nullable().optional()`, and `updateProjectBindingContent` applies
  `document.set('store', update.store)`. Any Project Binding save from a project that declares
  `store: {id, checkout: dedicated}` rewrites the node to the bare id, so the checkout request is lost
  without a diagnostic. Reading the map form alone would leave this half-migrated. The projection test
  must cover save-after-read.

Also confirmed inline: `list|status|show|context|schemas|version --json` and
`instructions apply|archive --json` are byte-unchanged in the range (no touched files), while
`instructions create --json` gains an optional `preset` member; `docs/agent-contract.md` has no consumer
in `packages/**` or `scripts/**`, so its byte-identical status carries no risk either way.

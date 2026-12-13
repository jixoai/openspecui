<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. Name the production owner for every slice, so the diff review has a checklist.
2. Record the measured discriminators before any production edit, so fixtures are evidence not guesses.
3. Keep the CLI-owned surfaces listed as deliberate non-work.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

# Implementation notes — v24 line

## Owner map

| Slice | File(s)                                                                                                                   | Why                                                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1    | `packages/core/src/openspec-compat.ts`                                                                                    | The single source of the admitted window, series, ranges, and tag pattern                                                                                       |
| S1    | `packages/core/src/agent-delivery-registry.ts`                                                                            | Series union, `parseOpenSpecCliSeries`, provenance union                                                                                                        |
| S1    | `packages/core/src/tool-init-state.ts`                                                                                    | Generator staleness baseline                                                                                                                                    |
| S2    | `packages/core/src/cli-contracts/workflow.ts`                                                                             | `CliUpdatePlanSchema`                                                                                                                                           |
| S2    | `packages/web/src/components/config/agent-integrations-command-dialog.tsx`                                                | Plan preview presentation                                                                                                                                       |
| S2    | `packages/server/src/router.ts`                                                                                           | `updatePlanPreview` already forwards `force`; no change expected                                                                                                |
| S3    | `packages/core/src/opsx-entity.ts`                                                                                        | `parseOpsxEntityMetadata` / `ParsedEntityMetadata` — the one parser; `adapter.ts:418` and `opsx-entity.ts:204` both consume it, so the preset branch lands once |
| S4    | `packages/core/src/planning-config.ts`                                                                                    | `ProjectBindingStore` + diagnostics **and** `ProjectBindingUpdateSchema` / `updateProjectBindingContent`                                                        |
| S4    | `packages/server/src/planning-config-service.ts`                                                                          | `writeProjectBindingConfig` forwards the update unchanged; it must forward the checkout kind                                                                    |
| S4    | `packages/web/src/components/config/project-binding-section.tsx`                                                          | Draft payload `store: storeId.trim() \|\| null` currently sends a bare id                                                                                       |
| S5    | `packages/core/src/cli-contracts/store.ts`                                                                                | `CliDoctorRootSchema`                                                                                                                                           |
| S5    | `packages/core/src/cli-contracts/workflow.ts`                                                                             | lifecycle `presets` members                                                                                                                                     |
| S6    | `references/openspec-2.4.1-report.md`, `README.md`, `README-zh.md`, `packages/cli/README.md`, `AGENTS.md`, `.changeset/*` | Truth surfaces                                                                                                                                                  |

## Measured facts (pinned 2.4.1, before production edits)

- `update --dry-run --json` prints `{changes, notes, failures, asks, globalSkills?}` — `asks` is always
  present (`src/cli/index.ts:374` prints the plan object verbatim).
- `globalSkills` is spread only when a plan has machine-wide skill writes
  (`...(this.globalPlan && { globalSkills: this.globalPlan })`), so absence means "no machine-wide
  write", never `{write: 'definite', changes: []}`.
- `asks` is `false` with `--force` and with a non-interactive run that reaches no prompt; a dry run
  sets `asks = true` when it _would_ have prompted (`shouldPrompt()`).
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

## Independent review round (reviewer channel, 2026-12-13)

Score 6/10 at `ae107cb2`. Every finding below was re-verified before being folded in.

**Fixed as HIGH**

1. **Floor justification was false.** 2.4.0 does _not_ ship `globalSkills`: `git show
v2.4.0:src/core/update-plan.ts` has `asks` and zero `globalSkills`, and
   `v2.4.0:src/core/global-skill-changes.ts` does not exist. `git merge-base --is-ancestor f3909b98
v2.4.0` answers NO, so `skillsScope` persistence is 2.4.1-only too. The floor stays 2.4.0 (the
   1.16.0/1.16.1 precedent) but the report now carries a per-member introducing-release table and the
   delta forbids reading an absent `globalSkills` as "no machine-wide write" on a 2.4.0 session.
2. **Pin gate was red.** `node scripts/check-openspec-reference.mjs` exited **1** ("must point to
   1cd87c4e… but HEAD is 28818247"). Four constants carried the old commit:
   `prepare-openspec-reference.mjs:58`, `upstream-contract-regression.test.ts:125`,
   `w2-project-binding-playwright.ts:57`, `root-context-cold-start.integration.test.ts:56`. All rotated;
   the guard now exits 0.
3. **Preset identity does not bind artifacts.** `openspec schemas --json` scans only project/user/package
   dirs (`listSchemasWithInfo`), so a preset's schema is never listed and `schema which <name>` answers
   "not found". Upstream reports the preset's schema name beside `preset` instead. S3 now degrades with
   distinct preset evidence rather than pretending the schema is loadable.
4. **`preset` rides six payloads we rebuild.** `status --json` (single and batch),
   `instructions apply|archive|create --json`, per-artifact `instructions`, `new change --json`, plus
   `root.binding` on every `toRootOutput`. `ChangeStatusSchema` and the instruction schemas have neither
   `preset` nor `.passthrough()`, and `projectWorkflowStatus` is an explicit literal, so the member is
   dropped twice. New slice S3b.
5. **The submodule worktree was dirty (43 entries).** An `openspec init --scope project` had been run
   inside the pin during measurement, moving `skills/*/SKILL.md` into `.agents/skills/`. `git checkout --
.` + `git clean -fd` restored it; `git status --porcelain` is empty and HEAD is `28818247` (v2.4.1).

**Fixed as MEDIUM**

6. `projectKeepsOwnSkills` reads only `config.yaml` and only an unquoted scalar. Upstream writes to
   `config.yml` when that file is the one present, and `skillsScope: "project"` is legal YAML it parses
   as `project`. The `.openspec-target` marker branch covers real project-scope installs, so this is
   narrow — but the reader now parses YAML and reads both filenames.
7. The store map fix needs an owner for "preserve the checkout kind on re-save":
   `updateProjectBindingContent` receives only the update and never reads the current node. S4 now
   accepts `{id, checkout?}` and re-emits the map form, and names the UI draft
   (`use-project-binding-settlement.ts`, `routes/config.tsx`) that must carry and display it.
8. Read paths now require network for any uncached preset link (`preparePresetsForRoot`, 120 s git
   budget), and a broken link exits 1 with `preset_link_invalid`. Recorded as P2b: we keep failing closed
   and surface the CLI's code; a checkpoint pins that a link failure is CLI evidence, never a fabricated
   empty list.
9. `--force` does **not** always omit `globalSkills` — it flips `edit` to `clean` and `write` to
   `definite` unless the fallback install is unchanged. The measured bullet in the report is corrected and
   the fixture asserts the key set deliberately instead of "always absent".

**Also corrected:** the diffstat is `src/`-scoped (221 files / +16159 / -10954 for the whole range);
`src/cli/index.ts` also adds `--preset` on `instructions <artifact>` and `new change`; the two real
contract breaks are the `schema or preset` refinement and the strict `{id, checkout}` pointer;
`store bind|unbind` **does** have `--json`, so its deferral is P6-with-reason, not "no contract"
(`preset *` genuinely has none).

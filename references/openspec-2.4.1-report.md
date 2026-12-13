/\*\*

- Orthogonal intents (created 2026-12-13 Asia/Shanghai):
- 1.  Record the v2.3.0 -> v2.4.1 rotation as a _new minor line_ admitted as a new major
- (OpenSpecUI 24), with the empirical evidence for that classification.
- 2.  Grade every upstream change into the obligation classes this repository uses, naming
- the local projection owner for each one.
- 3.  Fix the fixture roles and the release gate for the 24 line.
-
- Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
- — the operator caught a stale detector: the previous round's `fetch origin --tags` had not
- refreshed existing tag refspecs and reported v2.3.0 as newest while npm `latest` was 2.4.1.
  \*/

# OpenSpec CLI 2.4.1 rotation report

## Decision

OpenSpecUI **24** admits OpenSpec CLI `>=2.4.0 <2.5.0` as a **single-series window** on a **new
major**, following the one-line-per-series cadence (`2.3 -> 23`, `2.4 -> 24`). The major encodes the
admitted CLI major+minor; it is not "the next major after 23".

The window opens at **2.4.0**, not 2.4.1, following the `1.16.0`/`1.16.1` precedent: only the pin
rotates inside a line, and a floor at the pin would reject the line's own first release. **But 2.4.0
is not a subset of 2.4.1**, so every projected member carries its true introducing release:

| Member                                                                      | Introduced                                | Consequence for a 2.4.0 executable                                                                |
| --------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `UpdatePlan.asks`                                                           | **2.4.0** (`4c2da48f`)                    | required by our schema; 2.4.0 always emits it                                                     |
| `ChangeMetadataSchema` `preset` + `schema or preset` required               | **2.4.0**                                 | preset-only metadata is legal                                                                     |
| `store:` `{id, checkout}` map form                                          | **2.4.0** (`e6dd0c84`)                    | map pointer parses                                                                                |
| `lifecycle actions` `presets`                                               | **2.4.0** (presets shipped in `a065e508`) | presets evidence exists                                                                           |
| `doctor`/`root` `binding`                                                   | **2.4.0**                                 | checkout binding evidence exists                                                                  |
| `UpdatePlan.globalSkills`, `GlobalSkillChange`, global-skill edit detection | **2.4.1** (`2f2ca621`)                    | **absent** — an omitted section means "this line cannot report it", _not_ "no machine-wide write" |
| `init --scope project` persisting `skillsScope: project`                    | **2.4.1** (`f3909b98`)                    | **not written**; the project-scope marker still exists                                            |

So `globalSkills` stays an optional member in the schema (that is correct for both releases), and the
presentation must not imply a machine-wide write is absent on a 2.4.0 session — it is unobserved.
Verified: `git show v2.4.0:src/core/update-plan.ts` has `asks` but zero occurrences of `globalSkills`,
and `v2.4.0:src/core/global-skill-changes.ts` does not exist.

CLI `<2.4.0` (the whole 1.x history and the 2.0-2.3 lines below the floor), prereleases, and
`>=2.5.0` are blocked by default. `2.5` is not pre-claimed.

## Evidence baseline

| Fact                            | Value                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pinned tag                      | `v2.4.1`                                                                         |
| Pinned commit                   | `288182470c89874d098609396b98ce129ff4d4ab`                                       |
| Also published as               | `@fission-ai/openspec@2.4.0` (tag `ba2f20bb`, the 2.4.0 Version-Packages commit) |
| Commits in range                | **16** (`git rev-list --count v2.3.0..v2.4.1`)                                   |
| `src/` diff                     | 59 files, **+4624 / -633**                                                       |
| Full range diff                 | **221 files, +16159 / -10954**                                                   |
| Command surface                 | `src/index.ts` **byte-identical** (`diff --stat` empty)                          |
| Agent contract surface          | `docs/agent-contract.md` **byte-identical**                                      |
| Tool inventory                  | `src/cli/index.ts` **changed** (+32/-12): new `preset add                        | update | extract`, `store bind/unbind`, new `--preset`on`instructions <artifact>`and`new change`, rewritten `--force`help, and`failChangeCommand` routing preset errors through the JSON envelope |
| `package.json` version at 2.4.1 | `2.4.1`                                                                          |

The two genuine contract breaks (both reproducible on the real binary, where 2.3.0 rejects and 2.4.1
resolves) are `ChangeMetadataSchema`'s `schema or preset is required` refinement and the strict
`{id, checkout}` store pointer. "No command was removed or renamed" is true but is not the reason this
is a new major.

The single most misleading measurement of this rotation: the previous round's detector reported "no
new tag" from an ordinary `git fetch origin --tags`, which does **not** refresh an already-present
`v2.4.0`/`v2.4.1` refspec. npm `dist-tags.latest` and `git fetch --tags --prune --force` agree on
`2.4.1`. Detection now requires both.

## Measured plan emission (pinned 2.4.1, isolated HOME)

Run in a fixture HOME where `init --tools=claude --scope=global` had installed skills and one
`SKILL.md` was then edited by hand:

- Without `--force`: `{changes, notes, failures, asks: true, globalSkills: {write: "possible",
changes: [{path: "~/.agents/skills/<skill>/SKILL.md", action, edit: "clean"|"edited"|"unknown"}, …]}}`
  — the paths are `~`-collapsed absolute paths, not project-relative, and `tool` is absent from
  `globalSkills.changes` (unlike the project `changes` rows).
- With `--force`: `asks: false` and **`globalSkills` omitted entirely** (`Object.hasOwn` false), which
  is exactly the absent-versus-empty distinction the projection must preserve.
- In a project with no global skills at all: keys are `changes, notes, failures, asks` and
  `asks: false`.

## Change classification

### P1 — must adapt (consumed contract or behavior changes)

| #   | Upstream change                                                                                                                                                | Evidence                                                                                                 | Local owner                                                                                                                                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `update --dry-run --json` gains a required boolean `asks` and an optional `globalSkills` object (`{write: 'definite'                                           | 'possible', toolSelectionPending?: true, changes: [{path, action, edit: 'clean'                          | 'edited'                                                                                                                                          | 'unknown'}]}`) | `src/core/update-plan.ts` `UpdatePlan`; `src/cli/index.ts:374` prints the object verbatim | `packages/core/src/cli-contracts/workflow.ts` `CliUpdatePlanSchema`; `packages/web/src/components/config/agent-integrations-command-dialog.tsx` |
| 2   | `update`/`init` now **prompt** before discarding global skill edits unless `--force` (dry run records the prompt in `asks`)                                    | `src/core/update.ts` `shouldPrompt()`; `src/cli/commands/store.ts` `--force` help text                   | server `repairStream`/`updateStream` (`packages/server/src/router.ts`), Config Agents copy                                                        |
| 3   | `.openspec.yaml` may declare **`preset:`** instead of `schema:`; `schema` becomes optional and `schema or preset` is required                                  | `src/core/change-metadata/schema.ts` `superRefine`; `src/utils/change-metadata.ts` `resolveChangeSchema` | `packages/core/src/opsx-entity.ts` `parseOpsxEntityMetadata` (warns "does not declare a usable schema name" on a preset-only change)              |
| 4   | `openspec/config.yaml` `store:` accepts **`<id>` or `{id, checkout: shared\|dedicated}`** (`checkout: dedicated` = per-project store checkout)                 | `src/core/project-config.ts` `store` union + `readStorePointer`                                          | `packages/core/src/planning-config.ts` `ProjectBindingStore` (map form currently reads as `invalid`/`store-not-string`)                           |
| 5   | `doctor` root health gains `binding?: string` (the checkout binding file) and prints bound-checkout lines                                                      | `src/core/relationship-health.ts`; `src/commands/doctor.ts:156`                                          | `packages/core/src/cli-contracts/store.ts` `CliDoctorSchema`/`CliDoctorRootSchema` (passthrough today, so decode survives; presentation does not) |
| 6   | `openspec init --scope project` now **persists `skillsScope: project`** in the project config, so `update` stops asking                                        | `src/core/project-skills-scope.ts` `rememberProjectSkills`; `src/core/update.ts` `keepsProjectSkills`    | `packages/core/src/tool-init-state.ts` `projectKeepsOwnSkills` already reads exactly `skillsScope:\s*project` — **verify**, do not rewrite        |
| 7   | `validate --all` lifecycle check moves from `readLifecycleConfigForRoot` to `checkLifecycleConfigs` and now runs `loadChangePreset` per change                 | `src/commands/validate.ts` diff                                                                          | `CliValidateItemSchema` (already admits `config`); preset failure arrives as `preset_*` — string-typed pass-through                               |
| 8   | `lifecycle actions --json` gains **`presets`** beside `hooks` (project hooks) / `presets` beside `actions` (per-hook), each `{name, hooks}` or `{name, error}` | `src/commands/lifecycle.ts` payload construction                                                         | `packages/core/src/cli-contracts/workflow.ts` `CliLifecycleActionsSchema` / `CliLifecycleHookActionsSchema`                                       |

### P2 — must adapt (new CLI-owned surface, no projection obligation this line)

| #   | Upstream surface                                                                                           | Evidence                                                      | Decision                                                                                                                                                                                                          |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `openspec preset add <preset...> <repo-or-path>`, `preset update [repo]`, `preset extract <preset> <path>` | `src/cli/commands/preset.ts` — none of the three has `--json` | **Out of scope.** A typed contract does not exist upstream, so a projection would be invented, not mirrored. Follows the v15 `update --dry-run` deferral precedent (that preview later landed as its own change). |

### P5 correction

`list|status|show|context|schemas|version --json` and the `instructions apply|archive` **files** are
untouched, but the **payloads** did change: `preset` is emitted on `status --json` (single and batch),
on `instructions apply|archive|create --json`, on per-artifact `instructions <artifact> --json`, on
`new change --json`, and `root.binding` rides every `toRootOutput`. That is a projection obligation this
line takes (see the P3/P5 tables above), not a "no surface" outcome.
| 2 | `openspec store bind <path> --json`, `store unbind --json` | `src/commands/store.ts` `bind`/`unbind`; payload `{store, project, path, binding, changed}` / `{project, path, removed}` | **Typed contract exists; projection deferred.** Binding is mutation authority over a CLI-owned checkout lifecycle, so presenting it is a separate authority decision — not a read-only rotation obligation. Recorded as P6 (deferred with reason), never as "no contract exists". |
| 3 | `preset add|update|extract` has **no** `--json` | `src/cli/commands/preset.ts` — every action body takes no options | **Out of scope.** No typed contract exists upstream, so a projection would be invented. |
| 3 | `config path` / `config list` / `config get` faster (read path refactor + `config-values.ts`) | `src/commands/config-read.ts`, `src/core/config-values.ts` | **No projection change.** Same output shapes; OpenSpecUI does not consume `config list` as a typed contract today. |

### P3 — parity only (upstream behavior we mirror, unchanged shape)

- `update` only refreshes the project's own skills when the project keeps them (`2.3.0` behavior retained,
  now also remembered via `skillsScope`). Our `projectKeepsOwnSkills` reader is already file/marker based.
- Global skill install continues to be one shared copy with per-tool links/copies; 2.4 adds edit detection
  (`global-skill-changes.ts` `GlobalSkillChange`), which we surface only through the dry-run plan (P1-1).
- The router skill's config-writing guidance (`2.4.1` #2414) and store-error reporting (`2.4.0` #2365) are
  skill text inside `skills/`; OpenSpecUI never writes or edits Agent artifacts.

### P4 — fixture evidence

- `openspec-cli-24` (2.4.1) becomes the pinned positive line: `update --dry-run --json` must decode with
  `asks` present and `globalSkills` when a project has global skills to switch; `validate --all` must
  accept a preset-linked change; `lifecycle actions --json` must accept `presets`.
- `openspec-cli-23` (2.3.0, unchanged version) becomes the below-admitted boundary: identity rejected,
  unsupported classification, and **2.4-only members absent** (`asks` absent from a 2.3.0 dry-run plan;
  per the v14 precedent we never assert that 2.3-era members are absent).
- A preset-only `.openspec.yaml` (`preset: foo`, no `schema`) is a **positive** 2.4.1 fixture proving the
  metadata contract widened; the same file under the 2.3.0 boundary must be rejected.

### P5 — no surface

- `src/index.ts`, `docs/agent-contract.md` byte-identical: no command was removed or renamed.
- `list`, `status`, `show`, `context`, `schemas`, `spec` commands: untouched in the range.

### P2b — read-path failure mode (upstream behavior, recorded as a boundary)

`resolveRootForCommand` now runs `preparePresetsForRoot` by default, and only `doctor` / `preset`
opt out. A **linked preset repo that cannot be fetched** therefore fails `list`, `status`,
`instructions`, `schemas`, `lifecycle actions`, `show`, `context`, `validate`, and `archive` with
`status[0].code: preset_link_invalid` **and exit 1** (`src/core/presets/git.ts` budget
`GIT_TIME_LIMIT_MS = 120_000`). Our executor maps exit≠0 to `success: false` and the kernel throws,
so one malformed preset link turns the whole Changes surface into a projection error.

This is CLI-owned behavior we must not paper over: the projection keeps failing closed and reports the
CLI's own code. What this line adds is the _record_ that a read path can now require network, and a
checkpoint that a preset-link failure surfaces as CLI evidence rather than a fabricated empty list.

### P6 — non-obligation (recorded, not implemented)

- `openspec preset *` mutation and `openspec store bind/unbind` typed projection (P2-1/P2-2).
- Dedicated store **checkout lifecycle** inside OpenSpecUI (creating/reusing checkouts per workspace).
  The CLI owns it; a UI-side checkout manager would duplicate authority.
- `config get/list/path` typed projection.

## Agent delivery registry

The registry series rotates to **`'2.4'`** with every 2.3 physical fact carried forward: upstream
`AI_TOOLS`/installer catalog is **unchanged** in this range (no tool added or removed; `src/core/config.ts`
and `src/core/profiles.ts` are not in the diff). `'2.3'` joins the provenance union so 2.3-stamped installs
read as an earlier admitted line rather than unknown.

`openSpecCliSeriesGeneratesCommands` stays `false` for `'2.4'`: 2.0 retired command generation and 2.4 does
not bring it back (`src/core/command-generation/` untouched).

Generator staleness baseline rotates to **`2.4.1`**.

## Release gate

- Window `>=2.4.0 <2.5.0`, recommended/current `2.4.1`.
- Fixture roles as P4; the reference pin guard asserts the exact commit `28818247` (the prefix-guard
  lesson from the 23 line still applies: `describe --tags` can answer a stale-looking string).
- `references/openspec` gitlink must end at `28818247` and must not be reverted by the version commit.
- README (repository + `packages/cli/README.md`) and `AGENTS.md` state 2.4/24 in the same delivery.

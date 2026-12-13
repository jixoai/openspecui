/**
 * Orthogonal intents (created 2026-12-13 Asia/Shanghai):
 * 1. Record the v2.3.0 -> v2.4.1 rotation as a *new minor line* admitted as a new major
 *    (OpenSpecUI 24), with the empirical evidence for that classification.
 * 2. Grade every upstream change into the obligation classes this repository uses, naming
 *    the local projection owner for each one.
 * 3. Fix the fixture roles and the release gate for the 24 line.
 *
 * Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
 *   — the operator caught a stale detector: the previous round's `fetch origin --tags` had not
 *   refreshed existing tag refspecs and reported v2.3.0 as newest while npm `latest` was 2.4.1.
 */

# OpenSpec CLI 2.4.1 rotation report

## Decision

OpenSpecUI **24** admits OpenSpec CLI `>=2.4.0 <2.5.0` as a **single-series window** on a **new
major**, following the one-line-per-series cadence (`2.3 -> 23`, `2.4 -> 24`). The major encodes the
admitted CLI major+minor; it is not "the next major after 23".

The window opens at **2.4.0**, not 2.4.1, even though 2.4.1 is the pinned/current release: 2.4.0
already ships every contract this line projects, and 2.4.1 is an in-window patch (see
`2.4.0 -> 2.4.1` below). Raising the floor to 2.4.1 would reject 2.4.0 itself — that is a gate
change, not a patch rotation.

CLI `<2.4.0` (the whole 1.x history and the 2.0-2.3 lines below the floor), prereleases, and
`>=2.5.0` are blocked by default. `2.5` is not pre-claimed.

## Evidence baseline

| Fact | Value |
| --- | --- |
| Pinned tag | `v2.4.1` |
| Pinned commit | `288182470c89874d098609396b98ce129ff4d4ab` |
| Also published as | `@fission-ai/openspec@2.4.0` (tag `ba2f20bb`, the 2.4.0 Version-Packages commit) |
| Commits in range | **16** (`git rev-list --count v2.3.0..v2.4.1`) |
| Full diff | 59 files changed, **+4624 / -633** |
| Command surface | `src/index.ts` **byte-identical** (`diff --stat` empty) |
| Agent contract surface | `docs/agent-contract.md` **byte-identical** |
| Tool inventory | `src/cli/index.ts` **changed** (+32/-12): new `preset`, `store bind/unbind`, `--force` semantics |
| `package.json` version at 2.4.1 | `2.4.1` |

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

| # | Upstream change | Evidence | Local owner |
| --- | --- | --- | --- |
| 1 | `update --dry-run --json` gains a required boolean `asks` and an optional `globalSkills` object (`{write: 'definite'|'possible', toolSelectionPending?: true, changes: [{path, action, edit: 'clean'|'edited'|'unknown'}]}`) | `src/core/update-plan.ts` `UpdatePlan`; `src/cli/index.ts:374` prints the object verbatim | `packages/core/src/cli-contracts/workflow.ts` `CliUpdatePlanSchema`; `packages/web/src/components/config/agent-integrations-command-dialog.tsx` |
| 2 | `update`/`init` now **prompt** before discarding global skill edits unless `--force` (dry run records the prompt in `asks`) | `src/core/update.ts` `shouldPrompt()`; `src/cli/commands/store.ts` `--force` help text | server `repairStream`/`updateStream` (`packages/server/src/router.ts`), Config Agents copy |
| 3 | `.openspec.yaml` may declare **`preset:`** instead of `schema:`; `schema` becomes optional and `schema or preset` is required | `src/core/change-metadata/schema.ts` `superRefine`; `src/utils/change-metadata.ts` `resolveChangeSchema` | `packages/core/src/opsx-entity.ts` `parseOpsxEntityMetadata` (warns "does not declare a usable schema name" on a preset-only change) |
| 4 | `openspec/config.yaml` `store:` accepts **`<id>` or `{id, checkout: shared\|dedicated}`** (`checkout: dedicated` = per-project store checkout) | `src/core/project-config.ts` `store` union + `readStorePointer` | `packages/core/src/planning-config.ts` `ProjectBindingStore` (map form currently reads as `invalid`/`store-not-string`) |
| 5 | `doctor` root health gains `binding?: string` (the checkout binding file) and prints bound-checkout lines | `src/core/relationship-health.ts`; `src/commands/doctor.ts:156` | `packages/core/src/cli-contracts/store.ts` `CliDoctorSchema`/`CliDoctorRootSchema` (passthrough today, so decode survives; presentation does not) |
| 6 | `openspec init --scope project` now **persists `skillsScope: project`** in the project config, so `update` stops asking | `src/core/project-skills-scope.ts` `rememberProjectSkills`; `src/core/update.ts` `keepsProjectSkills` | `packages/core/src/tool-init-state.ts` `projectKeepsOwnSkills` already reads exactly `skillsScope:\s*project` — **verify**, do not rewrite |
| 7 | `validate --all` lifecycle check moves from `readLifecycleConfigForRoot` to `checkLifecycleConfigs` and now runs `loadChangePreset` per change | `src/commands/validate.ts` diff | `CliValidateItemSchema` (already admits `config`); preset failure arrives as `preset_*` — string-typed pass-through |
| 8 | `lifecycle actions --json` gains **`presets`** beside `hooks` (project hooks) / `presets` beside `actions` (per-hook), each `{name, hooks}` or `{name, error}` | `src/commands/lifecycle.ts` payload construction | `packages/core/src/cli-contracts/workflow.ts` `CliLifecycleActionsSchema` / `CliLifecycleHookActionsSchema` |

### P2 — must adapt (new CLI-owned surface, no projection obligation this line)

| # | Upstream surface | Evidence | Decision |
| --- | --- | --- | --- |
| 1 | `openspec preset add <preset...> <repo-or-path>`, `preset update [repo]`, `preset extract <preset> <path>` | `src/cli/commands/preset.ts` — none of the three has `--json` | **Out of scope.** A typed contract does not exist upstream, so a projection would be invented, not mirrored. Follows the v15 `update --dry-run` deferral precedent (that preview later landed as its own change). |
| 2 | `openspec store bind <path> --json`, `store unbind --json` | `src/commands/store.ts` `bind`/`unbind`; payload `{store, project, path, binding, status}` | **Out of scope this line**, recorded as a candidate. Store checkout administration already has an experimental App surface; binding is a mutation authority question, not a read projection. |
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

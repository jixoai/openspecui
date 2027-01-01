<!--
Orthogonal intents (created 2027-01-01 Asia/Shanghai):
1. Record the v2.4.2 → v2.5.0 rotation as a new minor line admitted as a new major
   (OpenSpecUI 25), with the measured evidence for that classification.
2. Grade every upstream change into the obligation classes this repository uses,
   naming the local projection owner for each one.
3. Fix the fixture roles, pinned aliases, and release gate for the 25 line.

Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# OpenSpec CLI 2.5.0 — rotation evidence

## Decision

**New minor line admitted as a new major**: OpenSpecUI **25** admits OpenSpec CLI
`>=2.5.0 <2.6.0` as a **single-series window**. The major encodes the admitted CLI
major+minor (`2.3 -> 23`, `2.4 -> 24`, `2.5 -> 25`); the line is not a patch bridge
because `docs/agent-contract.md` changes (one contract line) and the skill templates
change shape (eight workflows split into reference files). `src/index.ts` (command
surface) is **byte-identical**, so no command/flag was added or removed; the contract
change is still sufficient to move the admission line rather than widen v24.

The admission floor opens at **2.5.0**, not the pinned patch (there is only one release
so far: 2.5.0). All of CLI `<2.5.0` (the whole 1.x history, the 2.0–2.4 lines),
prereleases, and `>=2.6.0` are blocked by default; `2.6` is not pre-claimed.

The single contract change:

- `instructions apply --json` (§4.6) gains **`trackingFiles: ["/abs", ...]`** — the
  absolute path of every existing file holding the change's tracked tasks, each once.
  It is `[]` when the schema tracks no tasks (`taskTrackingConfigured: false`) or no
  tracked file exists yet. An unreadable tracked file is still listed there and also
  appears in `unavailableTrackingFiles` with the reason; `progress` counts only the
  readable files. The parsed **`tasks` list is deprecated** and will be removed in the
  next major version (#2487); until then it is returned unchanged.

## Evidence baseline

| Fact                          | Value                                                                                                                                                                                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pinned tag                    | `v2.5.0` (annotated tag object `a36ec721`)                                                                                                                                                                                                                                                              |
| Pinned commit                 | `7c853de78c51fc31a2728296f38eae754b9798d5` (`Version Packages (#2476)`)                                                                                                                                                                                                                                 |
| Previous pin                  | `v2.4.2` (`4f28a56a994ddbcdd647c1639036ab8c8b6d62a6`)                                                                                                                                                                                                                                                   |
| Commits in range              | **21** (`git rev-list --count v2.4.2..v2.5.0`)                                                                                                                                                                                                                                                          |
| Whole diff                    | **101 files, +3688 / −2447** (40 added, 61 modified)                                                                                                                                                                                                                                                    |
| `src/` diff                   | **18 files, +837 / −832**                                                                                                                                                                                                                                                                               |
| Command surface               | `src/index.ts` **byte-identical** (`git diff --quiet` rc=0)                                                                                                                                                                                                                                             |
| Agent contract surface        | `docs/agent-contract.md` **changed** (+1/−1: trackingFiles line)                                                                                                                                                                                                                                        |
| Other fixed surfaces          | `src/cli/index.ts`, `src/core/config.ts`, `src/core/profiles.ts`, `src/core/command-generation/`, `src/core/shared/skill-generation.ts`, `src/core/templates/skill-templates.ts`, `src/core/update-plan.ts`, `src/core/skill-installer.ts`, `src/core/artifact-graph/outputs.ts` **all byte-identical** |
| Upstream npm package          | `@fission-ai/openspec@2.5.0`; integrity `sha512-G+EOojbUrkOd9s/WSfsr2m+00TqixauUGxHa4EcZFpoj3OHYREt1mtDTHbc/Y5a/MHPfJfB6Q31pRrLqsLtjlg==`; engines `>=22.20.0`                                                                                                                                          |
| Dependency bumps              | direct `skills` `1.10.1` → `1.11.0`; direct `ora` `^9.4.1` → `^10.0.0`; skills 1.11.0 pulls `tar@8.2.4`, ora 10 pulls `string-width@8.3.0`                                                                                                                                                              |
| Skill template/reference diff | `src/core/templates/workflows/`: 8 files, +517/−683; `skills/`: 19 added reference files, 8 modified SKILL.md plus 1 modified reference file (router `openspec` unchanged)                                                                                                                              |

## Measured 2.5.0 behavior (pinned binary, isolated HOME)

Replay provenance (2027-01-01): the `trackingFiles` table, preset status probes, and
goose/zencoder delivery probes were measured during the P0/P1 evidence pass; the CRLF
config-edit difference was re-replayed independently in Round-B. `preset_config_changed`
and the symlink relative-link repair are recorded from upstream source/tests, not directly
replayed. Unreplayed items are marked below.

### `trackingFiles` on `instructions apply --json`

| Case                                                                                      | 2.5.0 payload                                                                                                                                                       | 2.4.2 comparison                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Standard `spec-driven` change with `tasks.md`                                             | `trackingFiles: [<abs tasks.md>]`, `tasks` carries `sourcePath`+`line`, `progress {2,1,1}`, `taskTrackingConfigured: true`                                          | key **absent** (`Object.hasOwn` false) |
| Glob-tracked custom schema (`tracks: docs/tasks-*.md` / `**/tasks.md`), two matched files | `trackingFiles` lists both real paths in order; `progress` aggregates `{2,1,1}`; `notes.md` excluded                                                                | absent                                 |
| Schema with no `apply.tracks` (untracked)                                                 | `trackingFiles: []`, `taskTrackingConfigured: false`                                                                                                                | absent                                 |
| Tracked schema but task file not yet created                                              | `trackingFiles: []`, `taskTrackingConfigured: true`, `state: "blocked"`                                                                                             | absent                                 |
| Matched tracking file unreadable (chmod 000, POSIX)                                       | `trackingFiles` still lists it; `unavailableTrackingFiles: [{path, reason: "EACCES: ..."}]`; `progress` counts readable files only; `tasks: []`; `state: "blocked"` | absent                                 |

Other 2.5.0 JSON surfaces (`status --change`, `list --json`, `show --json`) do **not**
carry `trackingFiles`; the member is apply-instructions-specific (`src/commands/workflow/instructions.ts`).

### Preset metadata and config-edit behaviors (CLI-owned)

- Malformed `.openspec.yaml` naming a preset now reports `preset_unreadable` on 2.5.0 for
  the single-line flow/JSON forms too (`{preset: strict-tdd, goal: [`,
  `{"preset": "strict-tdd", "goal": [`), where 2.4.2 / 2.4.0 report `change_error` because
  their line-anchored regex cannot match them; multi-line malformed flow/JSON preset
  metadata already reported `preset_unreadable` on 2.4.2 / 2.4.0, and a missing-comma JSON
  preset reports `preset_unreadable` on both while a missing-comma flow preset answers
  `preset_not_linked` on both. Plain invalid YAML without a preset stays `change_error` on
  both. The diagnostic schema's `code` is an open string, so decode passes through
  unchanged. (Measured in P0/P1; re-probed on both pinned binaries 2027-01-01; upstream
  source/tests re-checked in Round-B.)
- `preset add` race guard emits `preset_config_changed` (message `"<config> changed while
OpenSpec was adding its presets."`, fix `"Run the command again."`); relative folder links
  compute from `path.dirname(configPath)` so symlinked `openspec/` resolves back to the
  collection. Both are CLI-only repairs (upstream tests `preset-add.test.ts`, `links.test.ts`;
  recorded from upstream source/tests, not directly probed).
- New `config.yaml` settings (`schema`/`defaultSchema`, `skillsScope`, `githubCopilot`)
  are edited text-preservingly: existing setting lines keep comments/spacing, a new
  setting goes after the last one above the example comments, and CRLF files keep CRLF.
  Measured (replayed in Round-B): `schema init --default` on a minimal CRLF config rewrites
  only the schema line and keeps every CRLF in 2.5.0, while 2.4.2 writes the whole minimal
  document as LF; on a full fresh-init 2.4.2 config the output can instead be mixed line
  endings, so the "whole document LF" assertion holds only for the minimal fixture shape.
  Generated configs' `skillsScope`/`githubCopilot` placement is identical on both.
  `src/utils/edit-yaml.ts` is new and fallback-based (`YamlEditError` → whole-document
  serialize for brace/flow configs). CLI-owned behavior; OpenSpecUI's existing Project
  Binding and Active Root editors only patch their own fields (`store`/`references`,
  `schema`/`context`/`rules`/`operations`) and never write skill references or presets.

### Generated skill references

Skill-template source word counts (`wc -w`) and `metadata.references` digests on the pinned tags.
These are the template/skill sources; the default core profile installs the router plus six core
workflows (7 skills, 19 reference files: apply, archive, explore, propose, sync-specs,
update-change), while `bulk-archive-change` and `verify-change` require a custom profile enabling
all workflows, and only then do all eight workflow skills carry references.

| Skill                          | 2.4.2 words | 2.5.0 words | `metadata.references`               | reference files                                                                    |
| ------------------------------ | ----------- | ----------- | ----------------------------------- | ---------------------------------------------------------------------------------- |
| `openspec-apply-change`        | 1877        | 824         | `e49c6c064d54`                      | `context-and-guidance.md`, `project-recovery.md`                                   |
| `openspec-archive-change`      | 2871        | 1529        | `8d7133c6fe3a`                      | `context-and-guidance.md`, `missing-main-spec.md`, `project-recovery.md`           |
| `openspec-bulk-archive-change` | 3499        | 2020        | `b6ce419c4a62`                      | `context-and-guidance.md`, `project-recovery.md`                                   |
| `openspec-explore`             | 1002        | 1029        | `4855701395ca` (was `ca4737a31c3c`) | `create-change.md`, `project-recovery.md` (modified)                               |
| `openspec-propose`             | 2618        | 1258        | `a5b313975c28`                      | `lifecycle-actions.md`, `list-workflows.md`, `older-cli.md`, `project-recovery.md` |
| `openspec-sync-specs`          | 2377        | 1298        | `3205fb803703`                      | `named-delta-paths.md`, `project-recovery.md`, `retire-capability.md`              |
| `openspec-update-change`       | 1733        | 766         | `1a73ae295515`                      | `new-glob-file.md`, `project-recovery.md`                                          |
| `openspec-verify-change`       | 2956        | 1613        | `43aa10857a1d`                      | `project-recovery.md`, `removed-requirements.md`, `renamed-requirements.md`        |
| `openspec` (router)            | 852         | 852         | `0d38a532e6f8` (unchanged)          | `answers.md`, `project-config.md`, `where-things-stand.md`                         |

`openspec-continue-change`, `openspec-ff-change`, `openspec-new-change`, and
`openspec-onboard` are unchanged.

### `skills@1.11.0` installer catalog change (consumed by the generated Agent table)

The upstream `skills` dependency from 1.10.1 to 1.11.0 keeps 79 agents but changes **two
agents' install facts** (`getSupportedAgents()` compared field by field):

- `goose`: `projectSkillsDir` `.goose/skills` → `.agents/skills`, `universal` false → true.
- `zencoder`: `projectSkillsDir` `.zencoder/skills` → `.agents/skills`, `globalSkillsDir`
  `$HOME/.zencoder/skills` → `$HOME/.agents/skills`, `universal` false → true.

Consequences in the local generated `packages/core/src/installer-catalog-tools.ts`
(owner `scripts/capture-installer-catalog.mjs`, rotated to `skills@1.11.0`):
`INSTALLER_CATALOG_TOOLS` rows for `goose` and `zencoder` become
`skillsDir: '.agents'`, `globalSkillsDir: null`, `detectionPaths: ['.agents/skills']`;
`INSTALLER_AGENT_FACTS` marks both `universal: true`, `deliversToSharedGlobal: true`,
with `goose.globalSkillsDir` still recording the catalog's own declared string
`.config/goose/skills` (a catalog fact, not a delivery target: universal tools read the
shared root; upstream `global-skills.ts` builds its dedicated-folder map only for
non-universal agents plus the two Antigravity variants) and `zencoder.globalSkillsDir`
becoming `.agents/skills`. Local `resolveToolSkillsScope` checks
`deliversToSharedGlobal` before the folder string, so both resolve `shared-global`;
`INSTALLER_CATALOG_TOOLS` rows for both get `globalSkillsDir: null`. Verified on the real
binaries: 2.4.2 project-scope init for `goose`/`zencoder` wrote their own
`.goose/skills` / `.zencoder/skills` folder beside `.agents/skills` (and global zencoder
wrote `~/.zencoder/skills` beside `~/.agents/skills`); 2.5.0 writes only the shared
`.agents` tree (project: `.agents/skills` + `.claude` link tree; global:
`~/.agents/skills`; no own folder, `.openspec-target` lists plain `goose`/`zencoder`
without `own-files`). No `src/` diff in upstream touches goose/zencoder directly (the
change is entirely in the `skills` package), so this is a real dependency-driven physical
fact the v25 registry must carry.

## Change classification

### P1 — must adapt (consumed contract or physical registry change)

| #   | Upstream change                                                                                                                                                                     | Evidence                                                                                                  | Local owner                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `instructions apply --json` gains required `trackingFiles: string[]` and deprecates `tasks` (still returned unchanged)                                                              | `src/commands/workflow/instructions.ts`, `src/commands/workflow/shared.ts`, `docs/agent-contract.md` §4.6 | `packages/core/src/cli-contracts/workflow.ts` `CliApplyInstructionsSuccessSchema`; `packages/core/src/opsx-types.ts` `ApplyInstructionsInputSchema` / `ApplyInstructionsProjectionSchema` / transform; `packages/core/src/opsx-kernel.ts` `fetchApplyInstructions` explicit rebuild; `packages/core/src/index.ts` type exports; evidence-only, never apply gating. `tasks` stays required and read verbatim under the deprecation window. |
| 2   | Admission window moves to OpenSpecUI 25: `>=2.5.0 <2.6.0`, floor 2.5.0, next 2.6.0, tag pattern `v2.5.*`                                                                            | v2.5.0 tag; contract change above                                                                         | `packages/core/src/openspec-compat.ts` constants/comments; `openspec-compat.test.ts`; `scripts/diagnose-cli-runner.mjs`; `scripts/setup-example.ts`; `packages/web/src/routes/settings.tsx` comment                                                                                                                                                                                                                                       |
| 3   | Agent registry series rotates to `'2.5'`; `'2.4'` joins provenance union; generator staleness baseline `2.5.0`; cleanup fallback label `OpenSpec 2.5 Agent delivery`                | window + patch baseline                                                                                   | `packages/core/src/agent-delivery-registry.ts`, `agent-delivery-registry.test.ts`, `tool-init-state.ts`, `tool-init-state.test.ts`                                                                                                                                                                                                                                                                                                        |
| 4   | Installer catalog change: `goose` and `zencoder` become universal/shared-delivery facts (`skills@1.11.0` bundled by CLI 2.5.0)                                                      | skills 1.10.1 vs 1.11.0 field comparison; real-binary init probe                                          | `scripts/capture-installer-catalog.mjs` → `packages/core/src/installer-catalog-tools.ts` (22 changed data lines; 14 insertions / 13 deletions including the header); registry/catalog tests remain data-driven; `tool-init-state` scope resolution reads the updated facts                                                                                                                                                                |
| 5   | Pin identity rotation: `openspec-cli-25` (2.5.0) positive; `openspec-cli-24` (2.4.2) becomes below-admitted boundary; `openspec-cli-2`/`openspec-cli-240` retire with their readers | pin + boundary law                                                                                        | `packages/core/package.json`; `packages/core/src/__tests__/official-cli-v25-fixtures.ts`; every `official-cli-v25-*` suite; `official-cli-v24-boundary-fixtures.test.ts`; `scripts/prepare-openspec-reference.mjs`; `packages/core/src/upstream-contract-regression.test.ts`; `packages/server/src/root-context-cold-start.integration.test.ts`; `packages/web/scripts/w2-project-binding-playwright.ts`                                  |

### P2 — CLI-owned behavior, executable fixture evidence required (no production projection)

| #   | Upstream change                                                                                                        | Evidence                                                                                                                                                                                                                                                                                                                         | Fixture obligation                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `trackingFiles` semantics across single/glob/untracked/missing/unreadable cases                                        | measured table above; upstream `test/commands/apply-instructions-tasks.test.ts`                                                                                                                                                                                                                                                  | Extend the apply-readiness suite (`official-cli-v25-apply-readiness-fixtures.test.ts`) with real-binary proofs for each branch, including `trackingFiles: []` + `taskTrackingConfigured` combinations and unreadable-file listing; decode through `CliApplyInstructionsSuccessSchema`                                                                                                                                                                                                         |
| 2   | Eight skill templates shortened and split to `references/`; `metadata.references` digests; router unchanged            | template word/digest table above; default core install probe (7 skills / 19 refs, no bulk-archive/verify-change); upstream `test/core/templates/*`                                                                                                                                                                               | New `official-cli-v25-skill-references-fixtures.test.ts`: default core `init --tools=claude --scope=project` gives 7 skills / 19 reference files; with a custom profile enabling all workflows, project- and global-scope init writes reference files + digest frontmatter for all eight workflows, `update --dry-run --json` restores removed references as `add` rows (project + `globalSkills`), and the 2.4.2 boundary lacks them                                                         |
| 3   | Preset metadata `preset_unreadable` on malformed flow/JSON YAML; `preset_config_changed` race; symlinked relative link | measured status probes; upstream `test/commands/presets.test.ts`, `preset-add.test.ts`, `links.test.ts`                                                                                                                                                                                                                          | `official-cli-v25-preset-fixtures.test.ts` (or extend boundary/boundary-suite): prove 2.5.0 reports `preset_unreadable` for single-line malformed flow/JSON preset metadata where 2.4.2 reports `change_error` (multi-line malformed preset metadata already answers `preset_unreadable` on both), and a plain invalid no-preset file stays `change_error`; relative folder link through symlinked `openspec/` resolves (POSIX; skip win32 if unsupported); `preset add` happy path unchanged |
| 4   | Config-edit text preservation (comments/CRLF kept, extracted via new edit-yaml)                                        | measured CRLF `schema init --default` output differs (`2.5.0` keeps CRLF for edited line + rest; `2.4.2` serializes LF); fresh-project `init --scope project` writes `skillsScope: project` above comments on BOTH; upstream `schema.test.ts`, `project-skills-scope.test.ts`, `project-root-guard.test.ts`, `edit-yaml.test.ts` | Prove `schema init my-workflow --artifacts proposal,specs,tasks --default` on an existing CRLF config keeps CRLF + surrounding comments on 2.5.0 while 2.4.2 normalizes to LF (boundary evidence); also prove fresh `init --scope project` `skillsScope` placement is identical on both (no false boundary assertion). Pure CLI-owned.                                                                                                                                                        |
| 5   | `skills@1.11.0` catalog change for goose/zencoder                                                                      | generated diff above; probe                                                                                                                                                                                                                                                                                                      | Covered by regenerating `installer-catalog-tools.ts` + the registry/scope tests that assert the generated table; add explicit assertions in `agent-delivery-registry.test.ts` / `tool-init-state.test.ts` for goose/zencoder shared delivery facts so the change is pinned rather than incidental                                                                                                                                                                                             |

### P3 — parity only

- `src/utils/change-metadata.ts` regex for malformed preset detection; `edit-yaml` fallback;
  `github-copilot/cloud-agent.ts` text-preserving write; `scripts/binary/install.sh` download
  non-empty check — all consume no OpenSpecUI contract beyond passthrough diagnostics (code
  is open string) and fixture-level proof under P2-3/P2-4.
- `src/commands/workflow/instructions.ts` `tasks` deprecation: keep our schema's `tasks` required
  and read-only; no new UI surface is required this line (trackingFiles is typed evidence; the
  UI already renders `progress`/`taskTrackingConfigured`/`unavailableTrackingFiles`). Optional
  follow-up presentation is deferred, not a v25 obligation.
- No upstream command/flag/member removals; `src/index.ts`, `cli/index.ts`, `profiles.ts`,
  `command-generation/`, `update-plan.ts`, `skill-installer.ts`, `outputs.ts` byte-identical.

### P4 — fixture evidence / roles

Fixture roles for v25 (this rotation retires the floor alias it orphaned; the pre-existing readerless `openspec-cli-110`/v11 helper stays untouched historical residue):

- **Positive** `openspec-cli-25` = `2.5.0` (`packages/core/node_modules/openspec-cli-25/bin/openspec.js`).
- **Below-admitted boundary** `openspec-cli-24` = `2.4.2` (the just-retired v24 line; its
  reader is the renamed boundary suite `official-cli-v24-boundary-fixtures.test.ts`,
  replacing the v23 boundary suite; `opsx-kernel-schemas-root.fixtures.test.ts` rotates its
  `PINNED_BINS` entry to `openspec-cli-25` / `2.5.0`).
- **Retired with no reader**:
  - `openspec-cli-2` (2.3.0) + `packages/core/src/__tests__/official-cli-v23-fixtures.ts`:
    their only reader was the v23 boundary suite, which this rotation replaces; the 2.3.0
    line is two majors below the floor and needs no carry-forward control.
  - `openspec-cli-240` (2.4.0) + the v24 helper's floor runner (`runFloorOpenspec`,
    `expectFloorVersion`, `OPENSPEC_V24_FLOOR_VERSION`): their only readers were three
    v24-era floor proofs in two suites (`official-cli-v24-explore-reference-fixtures.test.ts`
    proves 2.4.0 lacks the Explore references; `official-cli-v24-preset-fixtures.test.ts`
    proves 2.4.0 emits `asks` without `globalSkills` and does not persist `skillsScope:
project`). 2.4.0 is now below the admitted floor, and 2.5.0 is its own line's floor
    (pinned is the floor), so there is no floor executable to rotate. The corresponding
    floor test cases retire with the alias.
  - Pre-existing readerless residue (not created by this rotation): `openspec-cli-110`
    (1.10.0) is referenced only by `packages/core/src/__tests__/official-cli-v11-fixtures.ts`,
    which has no importers at base `1e0d0d7b` either; left untouched.
  - Carry-forward aliases with live readers stay untouched: `openspec-cli-117` (update-reconcile,
    widened-decoders), `openspec-cli-116` (parser-acceptance, unrecognized-delta-section),
    `openspec-cli-112` (agent-command-content), and the older roots used by
    `official-cli-fixtures.test.ts` / `agent-command-content.test.ts`. `openspec-cli-16` has
    readers in Core spawn-mode tests and in the Server package's own manifest.
- All 23 `official-cli-v24-*` suites rotate names/imports to `official-cli-v25-*` (pinned 2.5.0)
  and their literals to 2.5.0; existing assertions must be re-measured on 2.5.0 (reference-file
  and plan-row facts change: a custom all-workflow profile's plan covers all eight workflow
  references, not only Explore, and each installed skill that carries references writes its
  `references/` files on init; the default core profile installs 7 skills / 19 references).
- Server/web fixture versions rotate from `2.4.2` to `2.5.0` (session samples, cold-start pin,
  W2 Playwright pin). Version literals in `AGENTS.md`/READMEs/`CLAUDE.md` and living specs rotate.

### P5 — no surface

- No new command, flag, option, environment variable, or JSON member outside `trackingFiles`
  (+ the `tasks` deprecation note). `update --dry-run --json` unchanged apart from path rows
  produced by the new reference files, which `CliUpdatePlanSchema` already represents.
- Other commands' JSON envelopes (`status`, `list`, `show`, `validate`, `context`, `schemas`,
  `doctor`, `version`, `lifecycle`, `config list`) byte-identical in shape; measured
  `status --change`/`list --json` carry no new keys.

### P6 — non-obligations

- Upstream CI/website/flake/docs-lab changes, `scripts/binary/install.sh` standalone installer
  curl guard, Version Packages release commit are upstream-only.
- `openspec-continue-change`, `ff-change`, `new-change`, `onboard`, router skill unchanged.
- `skills` dependency path references in `scripts/capture-installer-catalog.mjs` rotate to
  `1.11.0`; no other local code imports `skills`.

## Current owner map

| Surface                                   | Primary production owner                                                                                                                                                                                                                                   | Obligation this rotation                                                                                                                                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CLI identity gate / capability derivation | `packages/core/src/openspec-compat.ts`                                                                                                                                                                                                                     | open OpenSpecUI 25 window; rotate constants/comments                                                                                                                                                       |
| Apply instructions decode/projection      | `packages/core/src/cli-contracts/workflow.ts` (`CliApplyInstructionsSuccessSchema`), `packages/core/src/opsx-types.ts` (`ApplyInstructionsInputSchema`/`ApplyInstructionsProjectionSchema`), `packages/core/src/opsx-kernel.ts` (`fetchApplyInstructions`) | add typed required `trackingFiles` (required for the only admitted line, 2.5; absent-versus-empty preserved), preserve explicit rebuild; keep `tasks` required (deprecated window); surface/evidence tests |
| Apply UI evidence (optional)              | `packages/web/src/components/apply-progress-notice.tsx`, `packages/web/src/routes/change-view.tsx`, `packages/web/src/components/change-context-summary.tsx`                                                                                               | no required visual change this line; absent-versus-empty rules already implemented for tracking facts; if trackingFiles is rendered it must stay evidence-only                                             |
| Agent registry / generator baseline       | `packages/core/src/agent-delivery-registry.ts`, `packages/core/src/tool-init-state.ts`                                                                                                                                                                     | series `'2.5'` + provenance `'2.4'`; baseline `2.5.0`; cleanup fallback label `OpenSpec 2.5 Agent delivery`                                                                                                |
| Installer catalog generated table         | `scripts/capture-installer-catalog.mjs`, `packages/core/src/installer-catalog-tools.ts`                                                                                                                                                                    | regenerate from `skills@1.11.0`; goose/zencoder universal/shared-delivery facts                                                                                                                            |
| Pinned fixture matrix                     | `packages/core/src/__tests__/official-cli-v25-fixtures.ts`, `official-cli-v25-*.test.ts`, `official-cli-v24-boundary-fixtures.test.ts`                                                                                                                     | rotate matrix, add trackingFiles/skill-refs/preset/config proofs; retire the v23 boundary suite and v24 floor alias                                                                                        |
| Reference pin guard                       | `scripts/prepare-openspec-reference.mjs`, `packages/core/src/upstream-contract-regression.test.ts`                                                                                                                                                         | rotate EXPECTED_COMMIT to `7c853de7...`; add 2.5 source contract assertions (trackingFiles, task deprecation)                                                                                              |
| Cold-start integration / browser fixture  | `packages/server/src/root-context-cold-start.integration.test.ts`, `packages/web/scripts/w2-project-binding-playwright.ts`                                                                                                                                 | rotate commit/version expectations to 2.5.0                                                                                                                                                                |
| Mirror series constants                   | `scripts/diagnose-cli-runner.mjs`, `scripts/setup-example.ts`, `scripts/diagnose-cli-runner.test.mjs`                                                                                                                                                      | rotate to `'2.5'` / OpenSpecUI 25                                                                                                                                                                          |
| Living specifications                     | `openspec/specs/**`                                                                                                                                                                                                                                        | rotate current pin/baseline/admission statements + Agent inventory goose/zencoder facts                                                                                                                    |

## Release gate

- Window `>=2.5.0 <2.6.0`; current/recommended stable 2.5.x; pinned `v2.5.0` (`7c853de7`).
- Positive fixture executable `openspec-cli-25` prints `2.5.0`; boundary `openspec-cli-24`
  prints `2.4.2` (and projects no 2.5 inventory under the v25 gate).
- `references/openspec` gitlink must end at `7c853de78c51fc31a2728296f38eae754b9798d5` and
  must not be reverted by the version commit.
- Release via Manager Mode (owner confirmation precedes changeversion per upstream-rotation
  P6; the active user request explicitly says "跟进上线" and step 6 defines the release chain):
  `changeversion` → version PR CI green → merge → release workflow success → four independent
  facts per package (main head, remote tags, GitHub Release, npm per-package latest/version)
  → verify gitlink unchanged → resource cleanup and residue audit.
- Owner visual acceptance: no production UI/rendering change is planned for this line; if the
  implementation introduces a visible UI change it must ship an HTML visual report in the
  session visual directory. Automated results never mark Owner acceptance.

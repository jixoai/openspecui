<!--
Orthogonal intents (created 2026-12-23 Asia/Shanghai):
1. Record the in-window patch rotation v2.4.1 → v2.4.2 with measured evidence.
2. Separate the one CLI-owned artifact change (Explore references) from the areas with no
   production projection obligation.
3. Fix the fixture obligation, living-spec truth, and release gate for the unchanged v24 line.

Original request (2026-12-23): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# OpenSpec CLI 2.4.2 — rotation evidence

## Decision

**In-window patch rotation** for the unchanged `>=2.4.0 <2.5.0` v24 window. `src/index.ts` (command
surface) and `docs/agent-contract.md` (contract surface) are **byte-identical**, as are
`src/core/profiles.ts`, `src/core/command-generation/`, `src/cli/index.ts`, `src/core/config.ts`,
`src/core/shared/skill-generation.ts`, and `src/core/templates/skill-templates.ts` (`git diff --quiet`
per path). Therefore OpenSpecUI makes **no production projection logic or decoder change**: only the
pin identity, fixture constants, generator staleness baseline, documentation/spec truth, executable
fixture proof, and two exported output values rotate. Those two exported output values are
`ToolInitCleanupState.replacementLabel`'s fallback (`packages/core/src/tool-init-state.ts:707`), from
`'OpenSpec 1.15 Agent delivery'` to `'OpenSpec 2.4 Agent delivery'` (asserted in
`tool-init-state.test.ts`), and `PINNED_AGENT_GENERATOR_VERSION`, the fallback display constant for the
generator baseline, which rotates to `'2.4.2'`.

The one upstream `src/` change is `src/core/templates/workflows/explore.ts` (+60/−252): the generated
`skills/openspec-explore/SKILL.md` is shortened from 3,323 to 1,002 words (`wc -w`; the template
module itself is 4,682 -> 4,006 words) and two conditional instruction documents move
into `references/create-change.md` (added) and `references/project-recovery.md` (added). The installed
`openspec-explore/SKILL.md` frontmatter gains `metadata.references: "ca4737a31c3c"`. The rest of the
upstream range is tests, CI workflows, website docs, dependency bumps, and the Version Packages
commit.

The admission floor stays `2.4.0`: `OPENSPEC_CLI_MIN_VERSION`,
`OPENSPEC_CLI_TARGET_MIN_VERSION`, and `OPENSPEC_CLI_RECOMMENDED_MIN_VERSION` are window facts
(`>=2.4.0 <2.5.0`), not pin facts. Raising them to 2.4.2 would reject 2.4.0 and 2.4.1, which is a
gate change rather than a patch rotation.

## Evidence baseline

| Fact                     | Value                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pinned tag               | `v2.4.2`                                                                                                                                                            |
| Pinned commit            | `4f28a56a994ddbcdd647c1639036ab8c8b6d62a6`                                                                                                                          |
| Previous pin             | `v2.4.1` (`288182470c89874d098609396b98ce129ff4d4ab`)                                                                                                               |
| Commits in range         | **7** (`git rev-list --count v2.4.1..v2.4.2`)                                                                                                                       |
| Whole diff               | **21 files, +679 / −1209** (`git diff --stat v2.4.1 v2.4.2`)                                                                                                        |
| `src/` diff              | **1 file, +60 / −252** (`src/core/templates/workflows/explore.ts`)                                                                                                  |
| Command surface          | `src/index.ts` **byte-identical** (`git diff --quiet` rc=0)                                                                                                         |
| Agent contract surface   | `docs/agent-contract.md` **byte-identical**                                                                                                                         |
| Other fixed surfaces     | `profiles.ts`, `command-generation/`, `cli/index.ts`, `config.ts`, `shared/skill-generation.ts`, `skill-templates.ts` **all byte-identical**                        |
| Upstream npm package     | `@fission-ai/openspec@2.4.2`; `2.4.1` was the previous package version                                                                                              |
| Package dependency bump  | direct `skills` `1.9.1` → `1.10.1`; lockfile/transitive `minimatch` `11.0.9`→`11.0.10` and `@types/node` `22.20.7`→`22.20.8`; website bumps its own deps            |
| Agent catalog comparison | Built `skills` installer catalogs for 1.9.0, 1.9.1, and 1.10.1 are identical (`getSupportedAgents()` returns the same 79 agents; serialized export JSON byte-equal) |

## Patch delta by contract relevance

### P1 — identity and pin surfaces (rotate every current pin statement)

| Upstream                            | Local owner                                                                                                                                                                                                 | Action                                                                                                                                                                                                               |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Version Packages `4f28a56a` (#2470) | `packages/core/package.json` alias `openspec-cli-24`                                                                                                                                                        | `npm:@fission-ai/openspec@2.4.2` (done in P1)                                                                                                                                                                        |
| same                                | `pnpm-lock.yaml` (minimal alias/package/integrity/skills entries)                                                                                                                                           | rotate to 2.4.2; no reformat                                                                                                                                                                                         |
| same                                | `packages/core/src/__tests__/official-cli-v24-fixtures.ts` `PINNED_OPENSPEC_V24_VERSIONS` and bins key                                                                                                      | `['2.4.2']` / `'2.4.2'`                                                                                                                                                                                              |
| same                                | `packages/core/src/tool-init-state.ts` `PINNED_AGENT_GENERATOR_VERSION`, cleanup fallback `replacementLabel`, and `packages/core/src/tool-init-state.test.ts` baseline/cleanup assertions + positive stamps | `'2.4.2'` (generator staleness baseline) and `'OpenSpec 2.4 Agent delivery'` (cleanup label, asserted); retired samples stay                                                                                         |
| same                                | `packages/core/src/agent-delivery-registry.ts` current-line comments; `agent-delivery-registry.test.ts:1073` admitted sample                                                                                | comment truth + `['2.4.2','2.4']`; series logic stays `'2.4'`                                                                                                                                                        |
| same                                | `packages/core/src/official-cli-v24-*.test.ts` live headers/literals, `official-cli-v24-preset-fixtures.test.ts` `PINNED`                                                                                   | rotate current pin wording; preserve historical Original request lines                                                                                                                                               |
| same                                | `packages/core/src/opsx-kernel-cli-projection.test.ts` admitted sample `'2.4.1'`                                                                                                                            | rotate to `'2.4.2'`                                                                                                                                                                                                  |
| same                                | `packages/core/src/opsx-kernel-schemas-root.fixtures.test.ts` `PINNED_BINS` key                                                                                                                             | rotate to `'2.4.2'`                                                                                                                                                                                                  |
| same                                | `packages/core/src/upstream-contract-regression.test.ts` pin test/title and `EXPECTED_COMMIT`                                                                                                               | `4f28a56a994ddbcdd647c1639036ab8c8b6d62a6`                                                                                                                                                                           |
| same                                | `scripts/prepare-openspec-reference.mjs` `EXPECTED_COMMIT`                                                                                                                                                  | rotate and add dated history entry                                                                                                                                                                                   |
| same                                | `packages/server/src/root-context-cold-start.integration.test.ts` `PINNED_OPENSPEC_COMMIT` + version assertions                                                                                             | rotate to 2.4.2 / new commit                                                                                                                                                                                         |
| same                                | `packages/web/scripts/w2-project-binding-playwright.ts` commit + version assertion                                                                                                                          | rotate to 2.4.2 / new commit                                                                                                                                                                                         |
| same                                | `packages/server/src/*.test.ts`, `packages/web/src/**/*.test.tsx` session fixture versions, including `web/config-agents.test.tsx:406`                                                                      | rotate current-line decode/positive generated-by samples from `2.4.1` to `2.4.2`; fix stale `opsx-kernel-status-warnings.test.ts`/`planning-cli-projection-service.test.ts` fake versions so batch paths remain real |
| same                                | Root `README.md:119` / `README-zh.md:106` upgrade command; `CLAUDE.md:124` current report pointer; `scripts/capture-installer-catalog.mjs:18`                                                               | rotate upgrade command to `@2.4`; point current report at `references/openspec-2.4.2-report.md`; rotate catalog script to `skills@1.10.1` with measured equal catalog                                                |
| same                                | `AGENTS.md` live pin + new timestamped decision line; `openspec/specs/**` current pin/baseline statements; `references/openspec` gitlink                                                                    | rotate to 2.4.2 / `4f28a56a`                                                                                                                                                                                         |
| same                                | `packages/core/src/openspec-compat.ts` comments and `openspec-compat.test.ts` in-window samples                                                                                                             | prose updates only; **never** change range/floor constants                                                                                                                                                           |
| same                                | `packages/core/src/agent-delivery-registry.ts` comment, `.test.ts` admitted-series table                                                                                                                    | current series stays `2.4`; comment update only                                                                                                                                                                      |

### P2 — CLI-owned new behavior, fixture evidence required

`feat(skills): shorten Explore and move conditional steps to references (#2454)`,
commit `328b4e85`. The CLI now writes `references/create-change.md` and
`references/project-recovery.md` beside `openspec-explore/SKILL.md`, sets
`metadata.references: "ca4737a31c3c"` in its frontmatter, and its `update --dry-run --json` plan
reports those files as path rows. Measured on the pinned 2.4.2 executable in an isolated HOME:

- Project scope (`init <project> --tools claude --scope project`): files exist at
  `.agents/skills/openspec-explore/references/create-change.md` and
  `.agents/skills/openspec-explore/references/project-recovery.md`; on POSIX the `.claude/skills`
  tree links to the canonical `.agents/skills` skill, while on win32 upstream copies the project
  skill files instead of linking (`src/core/skill-installer.ts:128`).
- Global scope (`init <project> --tools claude`): files exist under
  `$HOME/.agents/skills/openspec-explore/references/`.
- After removing `references/` (isolated default HOME; under `pinnedFixtureEnv` with `XDG_CONFIG_HOME` the extra config row is absolute and its action may be `add` or `update`), project-scope `update --dry-run --json` returns:
  ```json
  {
    "changes": [
      {
        "path": ".agents/skills/openspec-explore/references/create-change.md",
        "action": "add",
        "tool": "openspec"
      },
      {
        "path": ".agents/skills/openspec-explore/references/project-recovery.md",
        "action": "add",
        "tool": "openspec"
      },
      {
        "path": "~/.config/openspec/config.json",
        "action": "update",
        "tool": "openspec"
      }
    ],
    "notes": [],
    "failures": [],
    "asks": false
  }
  ```
- Global-scope `update --dry-run --json` after removing references returns
  `globalSkills: { write: "definite", changes: [{ path: "~/.agents/skills/openspec-explore/references/create-change.md", action: "add", edit: "clean" }, { path: "~/.agents/skills/openspec-explore/references/project-recovery.md", action: "add", edit: "clean" }] }`,
  with no project `changes` rows for those files.
- Existing decoders are path-string based and accept these payloads unchanged; the fixture proof
  owns this fact, not a production edit.

### P3 — parity only

- `test: stop replacing process.env in config edit and store Git tests (#2452)`,
  `docs(community): add ks-gated schema (#2437)`, dependency bumps (`#2433`, `#2432`), and
  `ci: bump actions/setup-node (#2429)` do not touch a consumed OpenSpecUI contract.
- `skills@1.10.1` changes internal `defaultInstallMode`/`getAgentBaseDir` behavior; probes across
  2.4.1 vs 2.4.2 for seven tools measured identical project/global link/copy layouts, and OpenSpecUI
  does not import `skills` directly, so the projection is insulated.
- Upstream skill-template tests and installed skill content are CLI-owned artifacts; OpenSpecUI
  never hand-writes or deletes Agent artifacts.
- `scripts/capture-installer-catalog.mjs` still reads `skills@1.9.0` while the pinned CLI depends
  on `skills@1.10.1`. Measured catalogs for 1.9.0/1.9.1/1.10.1 are identical (79 agents, byte-equal
  serialized export), so the generated `installer-catalog-tools.ts` is unchanged. Decision for this rotation:
  rotate the script path to the pinned `skills@1.10.1` dependency and record the measured equality
  (no generated data change), keeping the script aligned with the pinned CLI dependency.

### P4 — fixture evidence

- All 23 `official-cli-v24-*` positive suites (the 22 existing plus the new Explore suite) run the
  pinned 2.4.2 executable via `openspec-cli-24` and must remain green after rotation.
- Add `official-cli-v24-explore-reference-fixtures.test.ts` proving:
  1. pinned 2.4.2 project-scope init writes both Explore reference files and the SKILL.md
     `metadata.references` digest, with file content naming the conditional workflows;
  2. removing `references/` produces project-scope `add` rows on `openspec` and global-scope
     `globalSkills` `add`/`clean` rows, and a settled `update` restores the files with an empty
     follow-up plan;
  3. the retained 2.4.0 floor executable does not emit these Explore reference files or metadata,
     proving this is a 2.4.2 fact rather than a 2.4.0 baseline.
- The retained 2.3.0 boundary (`openspec-cli-2`) and 2.4.0 floor (`openspec-cli-240`) aliases stay
  unchanged; existing boundary tests assert 2.3.0 identity/unsupported status/absence of 2.4-era
  members.

### P5 — no surface

- No new command, flag, option, JSON member, or environment variable on the pinned line.
- `update --dry-run --json` shape is unchanged; only the path rows change for the new reference
  files, which our existing `CliUpdatePlanSchema` already represents.

### P6 — non-obligations

- Upstream CI workflow bumps, `website` lockfile/package changes, `flake.nix`, `CHANGELOG.md`,
  `docs-lab/community/index.md`, and the Version Packages release commit are upstream-only.
- No README feature-matrix change is required for this patch; the `2.4.1` mentions in root
  README/package README are historical feature-introduction facts, not current pin statements. The
  package README remains in sync with the repository README per the release README law.

## Current owner map

| Surface                                      | Primary production owner                                                                                                   | Obligation this rotation                       |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| CLI identity gate / capability derivation    | `packages/core/src/openspec-compat.ts`                                                                                     | none (constants/comments only; no gate edit)   |
| Update plan decode                           | `packages/core/src/cli-contracts/workflow.ts`                                                                              | none; path rows already typed                  |
| Update plan preview UI                       | `packages/web/src/components/config/agent-integrations-command-dialog.tsx`                                                 | none; paths render verbatim                    |
| Agent delivery registry / generator baseline | `packages/core/src/agent-delivery-registry.ts`, `packages/core/src/tool-init-state.ts`                                     | baseline constant rotates to `2.4.2`           |
| Pinned fixture matrix                        | `packages/core/src/__tests__/official-cli-v24-fixtures.ts` and `official-cli-v24-*.test.ts`                                | rotate identity + add Explore references proof |
| Reference pin guard                          | `scripts/prepare-openspec-reference.mjs`, `packages/core/src/upstream-contract-regression.test.ts`                         | rotate `EXPECTED_COMMIT` and test              |
| Cold-start integration / browser fixture     | `packages/server/src/root-context-cold-start.integration.test.ts`, `packages/web/scripts/w2-project-binding-playwright.ts` | rotate commit/version expectations             |
| Living specifications                        | `openspec/specs/**`                                                                                                        | rotate current pin/baseline statements         |

## Release gate

- Window `>=2.4.0 <2.5.0`; current/recommended stable 2.4.x; pinned `v2.4.2` (`4f28a56a`).
- Positive fixture executable `openspec-cli-24` prints `2.4.2`; floor `openspec-cli-240` prints
  `2.4.0`; boundary `openspec-cli-2` prints `2.3.0`.
- Owner confirmation precedes `changeversion` (upstream-rotation P6: continuing work is not release
  authorization); the pending `.changeset/adopt-ui-sdk-button-group.md` shares the fixed group and
  will co-version the next patch release.
- `references/openspec` gitlink must end at `4f28a56a994ddbcdd647c1639036ab8c8b6d62a6` and must not
  be reverted by the version commit.
- Release via Manager Mode: `changeversion` → version PR CI green → merge → release workflow
  success → four independent facts per package (main head, remote tags, GitHub Release, npm
  per-package latest/version) → verify gitlink unchanged → resource cleanup and residue audit.
- Owner visual acceptance is not required for this rotation (no production UI/rendering changes; the
  cleanup fallback label is non-visual evidence text); automated smoke evidence verifies the existing
  application projects the same UI, and this report does not claim or mark Owner acceptance as complete.

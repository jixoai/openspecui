<!--
Orthogonal intents (created 2026-12-23 Asia/Shanghai):
1. Record the in-window patch rotation v2.4.1 -> v2.4.2 inside the unchanged v24 window.
2. Separate the zero-production-projection rotation from the one CLI-owned artifact change
   (Explore skill reference files) that needs executable fixture evidence.
3. Repair two existing living-spec truth drifts found while preparing the spec deltas so the
   updated specifications agree with the executable fixture matrix.

Original request (2026-12-23): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Intake — OpenSpec CLI 2.4.2 (in-window patch)

## What the rotation is

`v2.4.1` (`28818247`) -> `v2.4.2` (`4f28a56a`): 7 upstream commits, 21 files, +679 / -1209. The command
surface and Agent contract are zero-diff (`src/index.ts`, `docs/agent-contract.md`), as are
`profiles.ts`, `command-generation/`, `cli/index.ts`, `config.ts`, `shared/skill-generation.ts`, and
`skill-templates.ts`. The only upstream `src/` change is `src/core/templates/workflows/explore.ts`
(+60 / -252): the Explore skill is shortened and two conditional instruction files move under
`skills/openspec-explore/references/`. Evidence: `references/openspec-2.4.2-report.md`.

## Admission decision

OpenSpecUI 24 stays on the unchanged single-series window `>=2.4.0 <2.5.0`. The floor remains
`2.4.0`; no compat constant or capability gate changes. `2.4.2` is the new pinned current patch.

## Obligations

1. Rotate the pinned identity everywhere it is current: alias/lockfile (done in P1), fixture helper,
   fixture headers and admitted samples, generator baseline, pin guards, cold-start/web fixture
   commits and versions, `AGENTS.md`, living specs, changeset, report.
2. Prove the one new CLI-owned artifact behavior with a real executable fixture: `init` writes the
   Explore references, removing them produces project-scope `add` rows and global-scope
   `globalSkills` rows, a settled `update` restores them and converges, and the 2.4.0 floor lacks
   them.
3. Correct two pre-existing living-spec factual drifts that contradict the current fixtures:
   - `opsx-workflow-ui` still says the pinned matrix runs 1.17.0 / boundary 1.16.1 although the v24
     matrix uses 2.4.2, 2.3.0 boundary, and 2.4.0 floor; positive fixture-proof requirements still
     name 1.17.0/1.14.1 executables.
   - `projection-contract-truth` still states a 2.3 generator baseline / v23 registry while the
     production baseline and admitted registry are 2.4.x.

## Non-goals

- No production projection logic, decoder, UI, or library change; no new command/flag/JSON member.
  Two exported output-value constants rotate (`ToolInitCleanupState.replacementLabel` fallback and
  `PINNED_AGENT_GENERATOR_VERSION`); no rendering changes.
- No window widening or new major. `2.5` stays blocked and unclaimed.
- No README feature-matrix change required (the `2.4.1` mentions are historical feature
  introduction facts, not current pin statements). Release README law is audited at P6.
- No Owner visual acceptance: zero production UI/rendering changes (only pin constants, two exported
  output-value constants, fixtures, docs, and spec truth; the label is non-visual evidence text).

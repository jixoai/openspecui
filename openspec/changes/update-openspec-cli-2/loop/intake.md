<!--
Orthogonal intents (created 2026-12-05 Asia/Shanghai):
1. Record the objective: follow OpenSpec CLI 2.3.0 as a new breaking major line.
2. Separate the additive surfaces (lifecycle) from the ones that invalidate our model.
3. Name the detection defect that hid this release for five cycles, so it is not repeated.

Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
-->

# Intake — OpenSpec CLI 2.3.0 (new breaking major)

## What the rotation is

`v1.17.0` (`579fcac5`) → `v2.3.0` (`1cd87c4e`), 46 upstream commits, 324 files +22807/−8360,
`src/` 72 files +4358/−2414. Upstream `engines.node` moves to `>=22.20.0`.

`src/index.ts` and `docs/agent-contract.md` are byte-identical, but that is **not** a harmlessness
signal: the command surface is registered in `src/cli/index.ts` (26 → 28 commands), and the contract
document is narrative prose upstream did not refresh for 2.0.

## Admission decision

OpenSpecUI **23**, window `>=2.3.0 <2.4.0`. The major encodes the CLI major+minor (`2.3 -> 23`),
following every prior line (`1.7 -> 7`, `1.13 -> 13`, `1.17 -> 17`); it is not a generic "next major". Not opened at `2.0.0` because 2.1–2.3 deliver the capabilities
this line must project (global skills, the router skill, lifecycle actions); admitting 2.0 would promise
a surface we hold no fixture for.

## What actually breaks our model (measured, not inferred)

|                                             | 1.17.0                     | 2.3.0                                   |
| ------------------------------------------- | -------------------------- | --------------------------------------- |
| `init --tools=claude` project artifact dirs | 22 (6 skills + 6 commands) | **0**                                   |
| `$HOME/.agents/skills/**/SKILL.md`          | 0                          | **7** (6 workflows + `openspec` router) |
| `config list --json` `delivery`             | `"both"`                   | `"skills"`                              |
| `lifecycle actions --json`                  | command absent             | present                                 |

1. **Skills become one shared global copy** with per-tool links (plain copies where links fail).
2. **Command files are no longer generated** at all.
3. **`delivery` is retired** — still accepted so old configs do not break, but it changes nothing.
4. **Amazon Q Developer retires** with a `kiro` successor and cleanup of `.amazonq/`; separately the
   admitted inventory nearly doubles, 1.17.0's **50** → 2.3.0's **87** (49 literal + 38 synthesized from
   the `skills@1.9.0` installer catalog, which arrived in 2.1).
5. **`lifecycle` / `actions`** are new commands; `instructions ... --json` gains an optional `lifecycle`
   field; `validate --all` checks the `lifecycle:` block.
6. **`skillsScope: project`** lets a project keep its own copy, recorded in `openspec/config.yaml`.

Our `agent-delivery-registry.ts` holds **50 entries** (49 with a `skillsDir`, 1 `globalSkillsDir`, 34 with
a `command` artifact, 16 commandless). It models "one skill dir + one command artifact per tool", a layout
upstream no longer produces — and the inventory must roughly double. The work is a model rewrite, not a
constant rotation.

## Detection defect (recorded because it cost five cycles)

The scheduled probe used `git tag --list 'v1.*' --sort=-v:refname | head -5`. Upstream publishes both
`v2.3.0` and `@fission-ai/openspec@2.3.0`; the series-prefixed filter excluded every 2.x tag, so five
checks reported "no newer tag" while 2.3.0 was already out. The repository's own reference guards are
series-scoped **by design** (they verify the pinned line), so a wrong probe is invisible to a correct
gate. The fix belongs to the probe: list all tags, sort by version, never filter by the current series.

## Scope boundary

In: admission window, registry/skills-scope model, staleness scoping, `lifecycle` typed contract,
Config Agents truthfulness, fixture matrix, living-spec deltas, READMEs, governance line, changeset.
Out: writing or deleting Agent artifacts (still CLI-owned), any new UI capability beyond telling the
truth about the new layout.

## Evidence

`references/openspec-2.3.0-report.md` (P1–P6 classification, owner map, probe transcripts).

<!--
Orthogonal intents (created 2026-12-05 Asia/Shanghai):
1. Slice the work so identity lands first and every later slice builds on a green matrix.
2. Name the model rewrite explicitly — a rotation of constants would silently keep describing 1.x.
3. Give each slice a mechanically checkable green gate.

Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
-->

# Research plan — v18 line

## Slices

1. **S1 — production window (serial first).** `openspec-compat.ts`: target major 18, series `'2.3'`,
   min/target/recommended `2.3.0`, next-series gate `2.4.0`, range `>=2.3.0 <2.4.0`, tag pattern
   `v2.3.*`. `agent-delivery-registry.ts`: series `'2.3'`, `'1.17'` joins the provenance union.
   `tool-init-state.ts`: generator baseline `'2.3.0'`.
2. **S2 — skills-scope model.** Replace "one skill dir per tool" with the two-scope reality:
   `global` (shared `~/.agents/skills/`, per-tool link or copy) and `project`
   (`skillsScope: project`, project-local copy). `ToolSkillsScope` gains the global case without
   collapsing it into `user-global` (MiniMax keeps its own dedicated global dir).
3. **S3 — command artifacts become legacy evidence.** The 34 `command:` entries (of 50) stop being "where this tool's commands live" and become
   cleanup/retirement evidence; the 16 already-commandless entries need no retyping. `amazon-q` moves to a retired
   set with `kiro` as successor, and the 38 installer-catalog tools must be added or explicitly scoped out.
4. **S4 — lifecycle typed contract.** Gate `lifecycleActions` behind a capability, decode
   `lifecycle actions [--at] --json` (`{root, hooks:[{hook, actions:[{id,mode,title,description?,
instructions}]}]}` and the `--at` variant), and decode the optional `lifecycle` member on
   `instructions create|apply|archive`.
5. **S5 — Config Agents truthfulness.** `delivery` is no longer a lever; the page must present it as
   legacy configuration evidence, and show skills scope (global vs project) as an observed fact.
6. **S6 — fixture matrix + living specs + READMEs + governance + changeset.**

## Boundary discriminators (measured, so the fixtures can prove them)

1. **Skills landing spot.** `init --tools=claude` writes 0 project artifact dirs on 2.3.0 and 7
   `SKILL.md` under `$HOME/.agents/skills/`; on 1.17.0 it writes 22 project dirs and none global.
2. **Command generation.** 2.3.0 writes no `commands/` file anywhere; 1.17.0 writes 6.
3. **`delivery` inertness.** Setting `delivery: commands` on 2.3.0 changes nothing (the key is accepted
   and ignored); on 1.17.0 it changes what gets installed.
4. **Amazon Q.** `init --tools=amazon-q` on 2.3.0 fails with a retired-tool error naming `kiro`;
   1.17.0 installs it.
5. **lifecycle.** `lifecycle actions --json` exists only on 2.3.0; `hooks: []` on a project without
   `lifecycle:`, and the resolved action list with a valid block.
6. **`skillsScope: project`.** With it set, 2.3.0 keeps skills in the project; without it, global.

## Falsifiers

- Before S1, `classifyOpenSpecCliVersion('2.3.0')` is `unsupported`; after S1 it is `current`.
- The v2 fixture matrix must fail if the alias points at 1.17.0 (`expectPinnedVersion`).
- The skills-scope fixture must fail if the projection still reports a per-tool project skills dir for
  an admitted 2.3.0 session.
- The lifecycle contract must fail if the typed decode drops `description` or synthesizes `hooks: []`
  where upstream answers a failure envelope.
- The Config Agents state must fail if `delivery` still renders as an actionable control.

## Risks

- **Model rewrite breadth.** The registry feeds Config Agents, tool init state, and the Server transport.
  A half-rotation leaves a page that confidently shows a layout that no longer exists — the highest-risk
  failure mode of this line, and the reason S2/S3/S5 are separate slices with their own greens.
- **`skills@1.9.0` dependency.** New runtime dependency upstream; it must not leak into our published
  manifests.
- **Lockfile churn.** One alias add plus upstream dependency movement.

## Correction found after the first pass (recorded so it is not lost)

Upstream 2.3.0 **still ships** `src/core/command-generation/` (35 adapters) and still exports
`getCommandContents`/`generateCommands`; `init`/`update` simply stop _writing_ command files. Consequence
for us:

- `packages/core/src/agent-command-content.ts` still loads and still returns a catalog — it is not broken,
  it is **semantically dead**. Its whole purpose is "is this tool's command file current", which no longer
  describes any file the CLI produces.
- Therefore S3 must not merely retype `command:` entries: it must stop treating the catalog as delivery
  evidence, or the projection will keep manufacturing a confident answer about files that never exist.
- A regression guard is still worthwhile: the runtime import path must keep failing closed
  (`null`/`unavailableTools`) rather than throwing when a future line drops the module.

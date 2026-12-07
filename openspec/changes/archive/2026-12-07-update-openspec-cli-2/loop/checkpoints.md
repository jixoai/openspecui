<!--
Orthogonal intents (created 2026-12-05 Asia/Shanghai):
1. One falsifiable checkpoint per slice.
2. Every "rotated" claim tied to a mechanical sweep, with the deliberate keeps enumerated.
3. Model-rewrite checkpoints name the *observable* fact, not the constant that changed.

Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
-->

# Checkpoints — update-openspec-cli-2

## CP1 — Window and identity

- [x] `OPENSPECUI_TARGET_MAJOR = 23`; series `['2.3']`; min/target/recommended `2.3.0`; next gate `2.4.0`;
      range `>=2.3.0 <2.4.0`; tag pattern `v2.3.*`. Evidence: `openspec-compat.test.ts` anchors.
- [x] Alias `openspec-cli-2` = 2.3.0 prints `2.3.0`; **all four** commit guards
      (`prepare-openspec-reference`, `upstream-contract-regression`, `root-context-cold-start`,
      `w2-project-binding-playwright`) = `1cd87c4e…`; gitlink = `1cd87c4e…`.
- [x] Root `engines.node` floor tracks the pinned package (`>=22.20.0`), contributor-only (published
      packages unchanged).
- [x] `classifyOpenSpecCliVersion('2.3.0')` is `current`; `'1.17.0'` and `'2.0.0'` are `unsupported`.
- [x] Mechanical sweep: no current-line literal in `packages/*/src` still claims 1.17. The four remaining
      hits are dated header prose recording the retired v17 decision, not current claims.

## CP2 — Skills-scope model

- [x] An admitted 2.3.0 session projects the shared-global scope (`~/.agents/skills/`) **and** the
      per-tool link tree (`$HOME/<tool>/skills/*` → `../../…/.agents/skills/*`), never a per-tool project
      skills dir as the primary location.
- [x] `--scope project` projects the project-local topology (project `.agents/skills` +
      `.openspec-target` + per-tool links, no commands); `skillsScope: project` alone is **not** a lever
      before `init` and the fixture must show that.
- [x] MiniMax's dedicated global dir is not collapsed into the shared root. Evidence:
      `tool-init-state-link-tree.test.ts` (delivery root, copy fallback, project scope).

## CP3 — Command artifacts and retirement

- [x] `command:` entries are typed as legacy/cleanup evidence, not as the current delivery location.
      `openSpecCliSeriesGeneratesCommands('2.3')` is false, so the server never commissions command contents.
- [x] Tool inventory is **87** admitted entries (49 registry-declared + 38 installer-catalog), with
      `amazon-q` in a retired set carrying a `kiro` successor.
- [x] A 1.17-origin project's command files are reported as removable evidence, not as "current".
      They render as "Legacy commands" and only when a project still carries them.

## CP4 — lifecycle contract

- [x] `lifecycleActions` capability gates the typed decode; `lifecycle actions [--at] --json` decodes
      `{root, hooks|actions}` with `description` preserved when present and absent when not.
- [x] The authored config shape (`actions{title,description,instructions}` + `triggers[{on,action, mode}]`,
      mode **required on the trigger**) is distinguished from the resolved JSON projection.
- [x] Invalid `lifecycle:` yields `invalid_lifecycle_config`; an invalid `--at` hook yields
      `invalid_lifecycle_hook`; both are verbatim, never a synthesized empty list.
- [x] `instructions create|apply|archive --json` carries the optional `lifecycle` member. Measured shape is
      `{before?, completed?, handling}`; `create` is a schema artifact name, not a fourth operation, and the
      member is absent when nothing is configured (so the archive fixture proves the success shape first).

## CP4b — Widened decoders (silent-zero traps)

- [x] `validate --all` accepts a `type: 'config'` item and a `summary.byType.config` bucket; a real
      invalid-lifecycle payload decodes instead of failing closed.
- [x] `UpdatePlanNoteCode` admits all six values; a plan carrying a 2.3-only note code decodes.

## CP5 — Config Agents truthfulness

- [x] `delivery` renders as legacy configuration evidence, not as an actionable control. Owner visual
      acceptance of `/config/agents` is still pending and is the only unclosed part of this checkpoint.
- [x] Skills scope is shown as an observed fact with its source (project config or global default), and
      generator provenance now comes from the skills installer lock (`~/.agents/.skill-lock.json`, or
      `$XDG_STATE_HOME/skills/…`) because 2.3 writes no `generatedBy` stamp.

## CP6 — Truth surfaces and delivery

- [x] Delta specs validate strict (`Change 'update-openspec-cli-2' is valid`). After archive,
      `validate --specs` reports 20/20 passed; `--strict` still reports the pre-existing
      placeholder-Purpose warnings already present on the merged base (12 legacy specs, the three
      touched ones included), which a delta cannot replace.
- [x] READMEs/AGENTS state 2.3; changeset is major.
- [ ] Full gates green; PR merged with `mergedAt`; archive applied; release 23.0.0 with four facts and an
      unchanged gitlink.

<!--
Orthogonal intents (created 2026-12-05 Asia/Shanghai):
1. One falsifiable checkpoint per slice.
2. Every "rotated" claim tied to a mechanical sweep, with the deliberate keeps enumerated.
3. Model-rewrite checkpoints name the *observable* fact, not the constant that changed.

Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
-->

# Checkpoints — update-openspec-cli-2

## CP1 — Window and identity

- [ ] `OPENSPECUI_TARGET_MAJOR = 18`; series `['2.3']`; min/target/recommended `2.3.0`; next gate `2.4.0`;
      range `>=2.3.0 <2.4.0`; tag pattern `v2.3.*`.
- [ ] Alias `openspec-cli-2` = 2.3.0 prints `2.3.0`; both `EXPECTED_COMMIT` guards = `1cd87c4e…`; gitlink =
      `1cd87c4e…`.
- [ ] `classifyOpenSpecCliVersion('2.3.0')` is `current`; `'1.17.0'` and `'2.0.0'` are `unsupported`.
- [ ] Mechanical sweep: no current-line literal in `packages/*/src` still claims 1.17.

## CP2 — Skills-scope model

- [ ] An admitted 2.3.0 session projects the shared-global scope (`~/.agents/skills/`) with per-tool
      link/copy evidence — never a per-tool project skills dir as the primary location.
- [ ] `skillsScope: project` projects the project-local scope instead, and the two are distinguishable.
- [ ] MiniMax's dedicated global dir is not collapsed into the shared root.

## CP3 — Command artifacts and retirement

- [ ] `command:` entries are typed as legacy/cleanup evidence, not as the current delivery location.
- [ ] Tool inventory is 49 admitted entries plus `amazon-q` in a retired set with `kiro` successor.
- [ ] A 1.17-origin project's command files are reported as removable evidence, not as "current".

## CP4 — lifecycle contract

- [ ] `lifecycleActions` capability gates the typed decode; `lifecycle actions [--at] --json` decodes
      `{root, hooks|actions}` with `description` preserved when present and absent when not.
- [ ] Invalid `lifecycle:` yields the typed `invalid_lifecycle_config` failure envelope verbatim, never a
      synthesized empty list.
- [ ] `instructions create|apply|archive --json` carries the optional `lifecycle` member.

## CP5 — Config Agents truthfulness

- [ ] `delivery` renders as legacy configuration evidence, not as an actionable control.
- [ ] Skills scope is shown as an observed fact with its source (project config or global default).

## CP6 — Truth surfaces and delivery

- [ ] Living-spec deltas validate strict with every carried-forward scenario intact.
- [ ] READMEs/AGENTS state 2.3; changeset is major.
- [ ] Full gates green; PR merged with `mergedAt`; archive applied; release 18.0.0 with four facts and an
      unchanged gitlink.

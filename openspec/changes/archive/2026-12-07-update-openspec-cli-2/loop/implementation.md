<!--
Orthogonal intents (created 2026-12-05 Asia/Shanghai):
1. Keep implementation reality synchronized with the plan.
2. Record every correction with the measurement that forced it.

Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
-->

## Implementation Log

### 2026-12-05 — detection defect and P0–P2

The scheduled probe (`git tag --list 'v1.*'`) excluded the entire 2.x line because upstream publishes
both `v2.3.0` and `@fission-ai/openspec@2.3.0`. Five cycles reported "no newer tag" while 2.3.0 was
out. The repo's own reference guard was series-scoped by design, so it could not catch a wrong probe —
but see the review finding below: it was also _itself_ fake-green.

### 2026-12-05 — adversarial review, folded

One review round ran against the planning baseline with the real binaries. It found two blocking
factual errors of mine, both arithmetic, both now corrected against measurement:

- **Inventory was not 50 → 49.** The real 2.3.0 list is **87 tools**: 49 literal entries in
  `src/core/config.ts` plus 38 synthesized from the `skills@1.9.0` installer catalog, which arrived in
  **2.1**, not 2.3. Measured by triggering the CLI's own rejection (`init --tools=bogus` prints the
  full available list): 1.17.0 answers 50, 2.3.0 answers 87. Net change is `amazon-q` out, 38 in.
  My "50 → 49" came from counting only the literal block, which is the wrong frame.
- **Our registry is 50 entries, not 51**, of which 34 carry a `command` artifact and 16 are already
  commandless (49 `skillsDir`, 1 `globalSkillsDir`). S3 is therefore ~34 retypings plus 16 untouched
  entries, not a uniform rewrite.

Two HIGH findings changed the _classification_, not just the numbers:

- **`validate --all` and `update --dry-run` are NOT parity.** `validate --all` gains a `type: 'config'`
  item and a `summary.byType.config` bucket (measured on a real invalid-lifecycle payload at exit 1);
  our `CliValidateItemSchema` closes `type` to `change|spec`, so the payload fails to decode.
  `UpdatePlanNoteCode` widens from two values to six (`edited-skills | global-skills | removed-skills |
left-alone-skills`), while our decode stays a two-value enum. Both failures are silent-zero traps:
  a decode failure reads as "no evidence". They moved from P4 parity to P1 and gained CP4b.
- **The flagship pin guard was fake-green.** `check-openspec-reference.mjs` asserted a `v1.17.` prefix on
  `git describe`; on the v2.3.0 checkout it answered `v1.17.0-46-g1cd87c4e` and exited **0**. The guard
  now asserts the exact commit read from the same constant the build enforces. Red proof recorded: on
  the 1.17 checkout it exits 1; on 2.3.0 it exits 0.

Also folded: the command-surface growth is **one** new top-level group (`lifecycle`) with a nested
`actions`, not two peers; 2.3.0 also writes **7 per-tool links** under `$HOME/<tool>/skills/`, which is
what makes "0 project artifacts" true without meaning "writes nothing"; the `delivery` discriminator is
restated bidirectionally (1.17 removes 6 command files under `delivery: skills`; 2.3.0 has none to
remove); `skillsScope: project` before `init` does **not** move skills (the working levers are
`--scope project` and `update`'s `keepsOwnSkills`); `mode` lives on the trigger and is required, with
`invalid_lifecycle_config` and `invalid_lifecycle_hook` as distinct codes; two commit guards
(`root-context-cold-start`, `w2-project-binding-playwright`) had been missed by the pin commit; and the
root `engines.node` floor moves to `>=22.20.0` to track the pinned package.

One earlier reading of mine was also corrected: `src/index.ts` is a library barrel (`bin/openspec.js`
runs `dist/cli/index.js`), so its stability was never evidence of anything.

### 2026-12-07 — implementation corrections that only a real install could reveal

Two production claims in the plan were wrong, and both were caught by running the pinned binary with an
isolated `HOME` instead of reasoning from the registry.

- **The canonical tree is not delivery.** `init --tools=claude` writes 7 `SKILL.md` under
  `~/.agents/skills/` **and** 7 relative symlinks under `~/.claude/skills/`. A projection that counts the
  canonical tree reports a tool as installed while its own tree is empty and the tool can see nothing.
  The delivery root is now `<home>/<tool.skillsDir>/skills`, and only a universal `.agents` target reads
  the canonical tree directly. Red proof: with the old root the fixture reads 2/2 on an empty tool tree.
  Copy fallback matters too — upstream copies where links cannot be made, so the check must not require
  a symlink.
- **`generatedBy` no longer exists.** None of the 7 real `SKILL.md` files carries a stamp; provenance moved
  to the skills installer lock (`~/.agents/.skill-lock.json`, `ref: v2.3.0`, or its `XDG_STATE_HOME`
  relocation). Reading the frontmatter alone left **every** genuine 2.3.0 install unprovenanced, which
  the readiness rule turned into a false `stale-version` issue immediately after a successful init. My
  first fixture used a `generatedBy` frontmatter that upstream never writes — a fixture fiction — and was
  rewritten to model the lock. Verified end to end: a real `--tools=claude` project projects 6/6
  core-profile skills, `generatedBy 2.3.0`, `status: initialized`, no issues.

Also measured and folded here: the instruction `lifecycle` member is `{before?, completed?, handling}`
(`create` is a schema artifact name, not a fourth operation; custom `custom.*` hooks are addressable via
`--at` but never folded into the operation projection; a phase is absent rather than empty); and
`lifecycle actions --at` answers `invalid_lifecycle_hook` naming the six built-in hooks. The gated
executor method was red-proved by deleting the gate: the refusal test then sees an executed result.

### 2026-12-07 — a third correction: the global root is a per-tool installer fact

The first link-tree fix used `<home>/<tool.skillsDir>/skills` as the global root. That is right for
Claude Code and wrong for **31 of the 87** tools, measured against the pinned installer catalog:
`cursor` and `amp` are universal and read `~/.agents/skills` even though their project folder is
`.cursor`/`.agents`; `astrbot` reads `~/.astrbot/data/skills` globally but `data/skills` in a
project; `devin`, `crush`, `goose`, `kimchi`, `qoder-cn`, `trae-cn` and `cortex` all have global
folders that their project folder does not predict. The root is now generated as
`INSTALLER_AGENT_FACTS` from the same catalog the CLI depends on, and the runtime reads it instead
of deriving anything.

The same probe exposed two adjacent truths:

- **Two tools cannot be delivered globally at all.** `eve` and `promptscript` declare
  `globalSkillsDir: null`, which is upstream's `supportsGlobalSkills` gate; `init` then chooses
  project scope by itself. Measured: `init --tools=eve` writes `<project>/.agents/skills` plus
  `<project>/agent/skills` and nothing under `$HOME`.
- **Project scope has installed evidence.** A project-scope install writes
  `<project>/.agents/skills/.openspec-target`; reading only `skillsScope: project` from config
  misses a project that reached that scope because of a non-global tool.

Finally, `stale-version` no longer fires on an absent stamp. 2.3 records provenance only for global
installs, so a fresh project-scope install has none; requiring a stamp reported it stale
immediately after a successful `init`. Staleness now requires a stamp from a non-admitted line.

Verified end to end on real installs: `claude` (dedicated `~/.claude/skills`, 6/6, gen 2.3.0),
`cursor` (shared `~/.agents/skills`, 6/6, gen 2.3.0), `eve` (project `agent`, 6/6),
`promptscript` (project `.agents`, 6/6), universal `agents` inside a project-scope project (6/6).

### 2026-12-07 — observation cost, measured rather than assumed

Correcting the observation set (64 distinct real global roots, the shared tree, and the `~/.agents`
lock directory) raised the settles a projection performs, so two measurements were taken rather
than guessed:

- A one-shot projection over the full 87-tool registry costs ~71 ms cold and ~417 ms warm; a
  project-scope projection with a marker costs ~293 ms.
- A retained projection's first emission (87 states, watcher registration included) costs ~645 ms.

The settlement ordering test's default 5 s budget was therefore structurally too small — it gates
its first pass deliberately and arms the whole root set — and now carries an explicit 30 s budget
naming the topology (64 global roots + 87 tool folders), not a padded timeout over a timing flake.
The live surface is unaffected: 645 ms is the real first-emission cost.

### 2026-12-07 — Delivery and release evidence

- **Rotation PR #338** merged 2026-12-07T08:59:25Z as `b6464e13`. The final head `22f10f7a` passed
  Fast Gate, Windows Portability Gate, Browser Gate and all three browser shards. Two CI rounds
  before it failed on fixture truth, not product behavior: the first Windows run expected the
  POSIX folder-link plan for a deleted tool skill, but upstream's `shared-skill-install.ts` copies
  files on win32, so the same repair is `.claude/skills/<skill>/SKILL.md` there; a later Linux run
  lost the native watcher event and the retained-global-tree scene's 15 s budget could not reach the
  documented backstop (20 s pooled cadence + up to 5 s jitter), so the scene now shortens the
  `OPENSPECUI_SETTLEMENT_INTERVAL_MS` seam before its first lease. Local final-head core suite:
  100 files / 949 passed / 13 skipped.
- **Archive PR #339** merged 2026-12-07T09:02:47Z as `3c4f00cd`. The archive moved the change to
  `openspec/changes/archive/2026-12-07-update-openspec-cli-2` and applied +1 added, 3 modified and
  1 requirement rename across the three living specs. Post-archive `validate --specs` is 20/20;
  strict mode still reports the pre-existing placeholder-Purpose warnings that 12 legacy specs
  already carried on the merged base, which a delta cannot replace.
- **Release PR #340** merged 2026-12-07T09:04:58Z as `68decfea`; release workflow `47786379815`
  published all five packages and pushed all five tags.
- **Base-version publication.** The `22.0.0` base consumed by the major changeset landed on `main`
  in PR #338, so the release workflow also published it (run `47785469842`, GitHub Release
  `openspecui@22.0.0` at 09:05:39Z). This matches the v11 line's `10.0.0` precedent; `latest` moved
  to `23.0.0` when this line published, and the base version is not a line release.

Four independent release facts, each verified separately:

| Fact           | Value                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------- |
| Main head      | `68decfea`                                                                                   |
| Remote tags    | `openspecui@23.0.0`, `@openspecui/{core,server,web,search}@23.0.0`, all peeled to `68decfea` |
| GitHub Release | `openspecui@23.0.0`, not draft, not prerelease, published 2026-12-07T09:11:35Z               |
| npm            | `latest` = `23.0.0` for all five packages; each `@23.0.0` manifest resolves                  |

The submodule gitlink is unchanged at `1cd87c4e` (v2.3.0) in the version commit `abb4aaed` and on
`main` at `68decfea`.

The local release run had to park the pre-existing Agent-delivery working-tree state first: the
primary checkout's `.claude/skills` entries are installer-created symlinks, and `git stash` refuses
tracked paths sitting beyond a symlink. The state was archived to a tar, the worktree normalized,
the release completed, and the exact tree (symlinks included) restored afterwards. The drifted
`references/openspec` submodule working tree (v1.17.0 while the gitlink was v2.3.0) was normalized
to the recorded gitlink by the release script and stays normalized.

<!--
Orthogonal intents (created 2026-12-04 Asia/Shanghai):
1. Record the v1.17.0 → v2.3.0 rotation: a breaking major line, not a patch.
2. Classify every upstream change against a local owner, and state plainly which local
   models must be rewritten rather than rotated.
3. Record the probe evidence that shaped the classification, including the ones that
   overturned an earlier reading.

Original request (2026-12-04): "我看到的上游已经到 v2.3.0"
-->

# OpenSpec CLI 2.3.0 — rotation evidence

## Decision

**New major line: OpenSpecUI 23**, window `>=2.3.0 <2.4.0`.

This is not an in-window patch rotation. Upstream 2.0 is a declared breaking release, and it changes
the physical artifact model OpenSpecUI projects:

- skills move from _one copy per project per tool_ to _one shared copy in `~/.agents/skills/`_, with
  per-tool folders reduced to links;
- command files stop being generated at all;
- `delivery` is retired;
- Amazon Q Developer is retired;
- `skills@1.9.0` (Vercel's installer) becomes a runtime dependency.

The admission window is `>=2.3.0 <2.4.0` rather than opening at `2.0.0` because 2.1–2.3 add
capabilities we must project (global skills, the router skill, lifecycle actions); admitting 2.0 would
promise a surface we have no fixture for.

## Evidence baseline

| Fact             | Value                                                     |
| ---------------- | --------------------------------------------------------- |
| Tag              | `v2.3.0` (also published as `@fission-ai/openspec@2.3.0`) |
| Commit           | `1cd87c4e811dbfe6f3bd380fe111aafa2fee017e`                |
| Previous pin     | `v1.17.0` (`579fcac5`)                                    |
| Commits in range | **46** (`git rev-list --count v1.17.0..v2.3.0`)           |
| Whole diff       | 324 files, +22807/−8360                                   |
| `src/` diff      | **72 files, +4358/−2414**                                 |
| Node floor       | upstream `engines.node` moves to `>=22.20.0`              |

### Surfaces that did **not** move

`src/index.ts` and `docs/agent-contract.md` are **byte-identical** (`git diff --stat` empty). That is
worth stating plainly because it is _not_ evidence of a harmless release: the command surface lives in
`src/cli/index.ts`, which did change (see T1), and the contract document is a narrative file that
upstream did not refresh for 2.0.

## Classification

### P1 — must rewrite (the projection model, not a constant)

| Upstream                                 | Local owner                                             | Action                                                                         |
| ---------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Skills become one shared global copy     | `packages/core/src/agent-delivery-registry.ts`          | **the 51 per-tool `skillsDir` + `command` entries no longer describe reality** |
| Per-tool folders become links            | `packages/core/src/tool-init-state.ts`                  | link/copy classification replaces "this tool's own skills dir"                 |
| Command files are no longer generated    | `agent-delivery-registry.ts` (`command:` artifacts ×51) | command artifacts become legacy/cleanup evidence only                          |
| `delivery` retired (accepted, no effect) | `packages/web/src/routes/config-agents.tsx`             | the control stops being a lever; it is at most display of a legacy key         |
| Amazon Q Developer retired               | `agent-delivery-registry.ts`                            | 50 tools → 49; `amazon-q` moves to a retired set with a `kiro` successor       |
| `skillsScope: project` opt-out           | `tool-init-state.ts`, Config Agents                     | a project may still keep its own copy; both scopes must be projected           |

Measured on the real binaries, a fresh `init --tools=claude`:

|                                    | 1.17.0                                      | 2.3.0                                   |
| ---------------------------------- | ------------------------------------------- | --------------------------------------- |
| project artifact dirs              | 22 (6 skills + 6 commands under `.claude/`) | **0**                                   |
| `$HOME/.agents/skills/**/SKILL.md` | 0                                           | **7** (6 workflows + `openspec` router) |
| `config list --json` `delivery`    | `"both"`                                    | `"skills"`                              |
| `lifecycle actions --json`         | command absent (exit 1)                     | present, `hooks: []`                    |

### P2 — new command surface (project it or record why not)

`src/cli/index.ts` grows from 26 to 28 `.command(` registrations, but the user-facing surface grows by
**one** top-level command group: `lifecycle`, with `actions` nested beneath it (`openspec actions` is
not addressable at top level; `openspec lifecycle --help` lists it). Verified on the installed
`dist/cli/index.js` (the entry `bin/openspec.js` actually runs), so the 26 → 28 count is right while
"two new commands" is not. Measured
shape (`openspec lifecycle actions --json`, exit 0):

```json
{ "root": {...}, "hooks": [ { "hook": "change.apply.before",
  "actions": [ { "id": "fmt", "mode": "suggest", "title": "Format code", "instructions": "Run prettier" } ] } ] }
```

`--at <hook>` answers `{ hook, root, actions }`. An invalid `lifecycle:` block is a **typed failure**
(`invalid_lifecycle_config`, exit 1) and never blocks commands that do not read it — the reader is
deliberately separate from the forgiving `readProjectConfig`, and unknown keys fail closed.

Note for the implementer — two shapes must not be conflated:

- **Authored** (`openspec/config.yaml`): `lifecycle: { actions: { <id>: { title, description,
instructions } }, triggers: [ { on: <hook>, action: <id>, mode: suggest|auto } ] }`. `mode` is
  **required on the trigger** (omitting it fails with `lifecycle.triggers[n].mode is required`), and
  unknown keys fail closed. Action keys are only `instructions | title | description` — a `mode` on the
  action is rejected.
- **Resolved** (`lifecycle actions --json`): the action object carries `id`, `mode`, `title`,
  `instructions` (and `description` when authored). The snippet above is this projection, not the config.

Two distinct failure codes, both exit 1 and both wrapping `hook` when `--at` is given:
`invalid_lifecycle_config` for a bad block, `invalid_lifecycle_hook` for an unknown hook name.

Probe history: three attempts failed before the authored shape was confirmed; each failure was a typed
error naming the offending key, which is why the errors are usable as documentation.

### P3 — carried-forward behavior (prove, don't re-derive)

`instructions create|apply|archive --json` gain an **optional** `lifecycle` field (absent when nothing
is configured) plus per-hook resolution; `validate --all` checks the `lifecycle:` block. `openspec
instructions create` now reports a missing OpenSpec root instead of resolving an implicit one. Tasks
that wrap across lines are read as one task (1.17.0 cut them at the first line break).

The router skill (`openspec`) ships with every profile and reads `references/` siblings; skills now
carry a `references/` folder.

### P3b — the delivery model measured on a real install (corrects the P1 rows)

Two facts only became clear by running a real `init --tools=claude` with an isolated `HOME`:

1. **The canonical copy is not always the tool's delivery.** 2.3.0 writes 7 `SKILL.md` under
   `~/.agents/skills/` **and** 7 per-tool entries under `~/.claude/skills/`, each a relative
   symlink into the canonical tree (`openspec`, 6 workflow skills, plus `references/`). A
   projection that counts only the canonical tree reports a tool as fully installed while its
   link tree is missing — the tool cannot see any of it. The delivery root is a **per-tool
   installer fact**, not a naming rule: a universal tool reads `~/.agents/skills`, a
   non-universal tool reads its own global folder, and those folders do not follow the project
   folder (`astrbot`: `data/skills` in a project, `~/.astrbot/data/skills` globally; `cursor`:
   `.cursor/skills` in a project, `~/.agents/skills` globally). Measured against the pinned
   catalog, a naive `<home>/<tool.skillsDir>/skills` rule is wrong for **31 of 87** tools.
   Plain directories are legal: upstream copies where links cannot be made. Two tools (`eve`,
   `promptscript`) declare no global folder at all, which is upstream's own
   `supportsGlobalSkills === false` gate — `init` then chooses project scope by itself, and the
   project tree is their delivery.
2. **`generatedBy` no longer exists.** SKILL.md carries no generator stamp (verified on all 7
   files). Provenance moved to the `skills` installer lock:
   `~/.agents/.skill-lock.json` (or `$XDG_STATE_HOME/skills/.skill-lock.json`), version 3,
   `skills.<name>.ref = "v2.3.0"`. Reading frontmatter alone therefore leaves **every** real
   2.3.0 install unprovenanced, and the readiness rule turns that into a false
   `stale-version` issue on a freshly initialized project. The lock is shared state, so it is
   read once per projection and applied only to a shared-global tool that actually delivers
   skills.

Project scope is likewise an installed fact, not only an authored one: a project-scope install
writes `<project>/.agents/skills/.openspec-target`, and `init --tools=eve` reaches that scope
without any config key (because `eve` cannot be delivered globally). Reading only
`skillsScope: project` from config would miss it.

End-to-end checks on the pinned binary, each against a real `init` with an isolated `HOME`:

| tool                                  | scope                               | projected                   |
| ------------------------------------- | ----------------------------------- | --------------------------- |
| `claude`                              | dedicated global `~/.claude/skills` | 6/6, gen 2.3.0, initialized |
| `cursor`                              | shared global `~/.agents/skills`    | 6/6, gen 2.3.0, initialized |
| `eve`                                 | project `agent`                     | 6/6, initialized            |
| `promptscript`                        | project `.agents`                   | 6/6, initialized            |
| `agents` (in a project-scope project) | project `.agents`                   | 6/6, initialized            |

### P4 — parity (verified by probe), with two exceptions that are NOT parity

`config list`, `list`, `doctor`, `context` and `status` keep their JSON shapes. `init --tools=none`
still writes the same `openspec/` tree. **Two surfaces move and must be treated as P1:**

- **`validate --all` gains a `config` item type.** Measured: an invalid `lifecycle:` block yields
  `{items:[{id:'lifecycle', type:'config', valid:false, issues:[…]}], summary.byType.config{…}}` at exit 1.
  Our `CliValidateItemSchema` closes `type` to `z.enum(['change','spec'])`, so a real payload **fails
  to decode** — and a decode failure surfaces as "no evidence", not as an error.
- **`update --dry-run --json` widens its note-code enum.** `UpdatePlanNoteCode` goes from
  `legacy-tool-directories | legacy-artifacts` to six values, adding `edited-skills | global-skills |
removed-skills | left-alone-skills`. Our decode is still the two-value `z.enum`, so any real plan
  carrying a new code fails closed the same silent way. (The empty-plan probe does not exercise this;
  the type definition is the evidence, and a fixture must construct a plan that carries one.)

### P5 — no local surface

`completion` cmd.exe detection, Windows symlink guidance, website/dependency churn.

### P6 — non-obligations

`docs-lab/`, `flake.nix`, upstream website.

## The detection defect that hid this for five cycles

My rotation probe used `git tag --list 'v1.*' --sort=-v:refname | head -5`. Upstream publishes **two
tag naming forms** (`v2.3.0` and `@fission-ai/openspec@2.3.0`), and the `v1.*` filter excluded every
2.x tag, so five consecutive scheduled checks reported "no newer tag" while `v2.3.0` was already
released. The guard in `scripts/check-openspec-reference.mjs` and `OPENSPEC_CLI_REFERENCE_TAG_PATTERN`
are series-scoped by design (they check the _pinned_ line), so they could not catch this either: a
wrong probe is invisible to a correct gate.

The fix is in the probe, not the repo: list **all** tags and sort by version, never filter by the current
series prefix.

## Owner map (for review)

| Upstream surface                    | Local production owner                             | Touched?                                    |
| ----------------------------------- | -------------------------------------------------- | ------------------------------------------- |
| `lifecycle` / `actions` command     | `packages/core/src/cli-contracts/*` (new decode)   | **yes — new typed contract**                |
| `instructions ... lifecycle` field  | `cli-contracts/workflow.ts`                        | **yes — optional member**                   |
| global skills layout                | `agent-delivery-registry.ts`, `tool-init-state.ts` | **yes — model rewrite**                     |
| `delivery` retirement               | `packages/web/src/routes/config-agents.tsx`        | **yes — control demoted to evidence**       |
| per-tool link tree                  | `packages/core/src/tool-init-state.ts`             | **yes — tool tree is the delivery root**    |
| skills installer lock provenance    | `packages/core/src/tool-init-state.ts`             | **yes — `generatedBy` frontmatter retired** |
| amazon-q retirement                 | `agent-delivery-registry.ts`                       | **yes — 49 tools + retired set**            |
| `skillsScope: project`              | `tool-init-state.ts`                               | **yes — two-scope projection**              |
| validate/list/doctor/context/status | `cli-contracts/*`                                  | no (shapes proven identical)                |
| `update --dry-run` plan             | `cli-contracts/workflow.ts`                        | no (shape proven identical)                 |
| command-generation adapters         | `agent-delivery-registry.ts`                       | no (upstream no longer emits commands)      |

## Release gate

Major release (`23.0.0`, following the major-tracks-CLI-minor law: `2.3` -> `23`). Delivery: merge the change, archive it through the official CLI, then release.
Four independent facts: main head, remote tags, GitHub Release, per-package npm; plus the submodule
gitlink unchanged by the version commit. Owner visual acceptance is **required** for the Config Agents
surface, because the skills-scope and delivery changes alter what that page can truthfully show.

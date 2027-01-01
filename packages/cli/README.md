<!--
Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
1. Document the npm-facing surface of the current openspecui release line (v25) only.
2. Keep commands, compatibility, and hooks aligned with the repository README facts.
3. Leave full version history and legacy archives to the repository README.

Original request (2026-08-19): "现在我们需要为 openspecui 这个 npm 包撰写一下 README.md 文件。但是不用发版本，下次发版本的时候带上去就行。和仓库的 README.md 不同的是，它更侧重于当前这个版本 v9."
Owner release law (2026-08-19): every release that updates the repository README must also update this package README.
Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
2026-10-25 (target-openspec-cli-15-line Slice 4): package README re-scoped to the v15 release line per the release README law.
2026-11-11 (update-openspec-cli-17): package README re-scoped to the v17 release line per the release README law.
2026-12-05 (update-openspec-cli-2): package README re-scoped to the v23 release line per the release README law.
2026-12-23 (update-openspec-cli-242): synced the upgrade command and generator note with the pinned OpenSpec CLI 2.4.2 release line.
2027-01-01 (update-openspec-cli-25): package README re-scoped to the v25 release line (OpenSpec CLI 2.5.x; trackingFiles, skill references, goose/zencoder shared delivery).
-->

# OpenSpecUI

A visual interface for [OpenSpec](https://openspec.dev) — the visual projection and operator for spec-driven development with AI agents.

OpenSpecUI 25 gives OpenSpec projects a reactive dashboard, an objective change workflow, a config workbench, real terminals, and static export — while the OpenSpec CLI stays the source of truth for every workflow fact.

## Requirements

- **OpenSpec CLI**: `>=2.5.0 <2.6.0` — the stable 2.5 line is current and recommended (single-series window). Older lines (including the whole 1.x history and the 2.4 line), prereleases, and `>=2.6.0` are blocked by default.
- **Node.js**: `>= 22.12.0` (the upstream npm package's floor; the standalone binary does not use Node)

```bash
npm install -g @fission-ai/openspec@2.5
```

## Quick start

```bash
# Recommended: run without a global install
npx openspecui@latest
bunx openspecui@latest

# Optional: install globally
npm install -g openspecui
openspecui
```

The bare command is an alias for `serve`. It starts the project backend; if a local App daemon is already running, the project is attached to its **Workspaces**. Otherwise an interactive terminal asks `Start OpenSpecUI App? [Y/n]`, and non-interactive execution opens **Direct Project Web** at `http://localhost:3100`.

## Three surfaces

**Native App** — a user-level App daemon hosts the bundled same-version App shell in a retained OpenTray window with a tray icon. Workspaces keep multiple projects in one place (favorites, recents, a task manager for running backends) alongside environment-scoped Stores.

```bash
openspecui start        # start/activate the App daemon (native OpenTray host)
openspecui start --web  # same daemon, Browser host instead
openspecui stop
openspecui restart
```

**Direct Web** — one explicit browser surface for the current project, no daemon required.

```bash
openspecui --web
```

**Static export** — a deployable snapshot for docs hosting or offline review; search keeps working from a worker index, no backend needed.

```bash
openspecui export -o ./dist
openspecui export -o ./dist --base-path /docs --clean
```

## Command reference

| Command                                     | Description                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `openspecui [project-dir]`                  | Serve a project (alias of `serve [project-dir]`)                                                 |
| `openspecui serve [project-dir]`            | Start the project backend and own its Server                                                     |
| `openspecui --app`                          | Ensure the App daemon is running and attach the project as a Workspace                           |
| `openspecui --web`                          | Open Direct Project Web; also attach when a daemon is already running                            |
| `openspecui --no-open`                      | No prompt, no daemon start, no Workspace registration, no browser                                |
| `openspecui --auth`                         | Generate a 256-bit Bearer credential for the whole access gate                                   |
| `openspecui --password <secret>`            | Use an operator secret instead of a generated credential                                         |
| `openspecui --port <port>`                  | Project web port (default 3100)                                                                  |
| `openspecui start / stop / restart [--web]` | Manage only the user-level App daemon, never project Servers                                     |
| `openspecui export -o <dir>`                | Static export; `-f html\|json`, `--base-path`, `--clean`, `--open`, `--references include\|omit` |
| `openspecui --otel --otel-endpoint <url>`   | Backend OpenTelemetry tracing                                                                    |

URL-valued App mode is not supported: the daemon always serves the App shell bundled with the same CLI release.

## What's inside

- **OPSX change workflow** — kanban lanes over tracked task phases with Continue / Fast-forward / Apply / Verify / Archive operators driven by live CLI evidence; admitted sessions load the whole change status list in one `status --all` spawn
- **Change evidence** — MODIFIED deltas can present the CLI's own requirement diff and warning evidence (`show --diff`) beside the local delta projection, validation findings reports (`validate --report findings`) with informational merge-conflict findings, `status` advisory warnings as a collapsed direct-plane summary row, Apply task `sourcePath`/`line` source locations and required `trackingFiles` evidence, spec requirement/scenario names from `show --type spec`, and per-entry `archived` inventory facts from `list --archived`/`--all`
- **Dashboard** — active changes with CLI-owned applying progress and a curated Code Git snapshot
- **Config workbench** — route-backed owners for project binding, active root, environment globals, and schemas, plus an adaptive setup guide and `init --language` on the admitted CLI line
- **Presets and store checkouts** — a linked preset may supply a change's schema and lifecycle actions (`preset:` in `.openspec.yaml`), and a project may declare `store: { id, checkout: dedicated }`; OpenSpecUI reads and preserves both declarations while `preset *` and the checkout lifecycle stay CLI-owned
- **Update plan evidence** — `update --dry-run --json` renders the plan's `asks` fact (whether an interactive update would prompt) and machine-wide `globalSkills` rows with per-file edit classification (pinned line 2.5.0)
- **Agent delivery** — the CLI-owned registry projects 87 tools on the 2.5 line (upstream added none across 2.4.0–2.5.0; goose and zencoder became universal shared-delivery tools in the 2.5 installer catalog) (49 registry-declared plus 38 from the upstream installer catalog); skills come from one global install; eight workflow skills plus the router carry a `references/` tree (default core installs 7 skills / 19 reference files; a custom all-workflow profile installs 13 skills / 24) (the shared `~/.agents/skills` tree for universal tools, each other tool's own catalogued folder), command files no longer exist as a delivery target, `delivery` is a retired key shown as evidence, Amazon Q Developer is retired in favour of Kiro, and generator provenance is read from `~/.agents/.skill-lock.json`
- **Terminals** — multi-tab PTY sessions (xterm and ghostty-web) with direct agent send
- **Git view** — commits, patches, and worktrees with explicit code/planning scope
- **Search** — reactive in live mode, worker-backed in static exports
- **Reactive kernel** — native file watching with push-notify / pull-refresh projections

## Project hooks

Project-local hooks live in `openspec/openspecui.hooks.ts`, outside persisted UI config. Types ship with this package:

```ts
import type { OnReadDocumentHookV1, OnRunWorkflowHookV2 } from 'openspecui/hooks'

export const onReadDocument: OnReadDocumentHookV1 = async (ctx, read) => {
  const result = await read()
  if (ctx.document.kind !== 'spec') return result
  return { ...result, watchFiles: ['openspec/glossary.md'] }
}

export const onRunWorkflow: OnRunWorkflowHookV2 = async (ctx, run) => {
  const result = await run()
  if (result.kind !== 'agent-prompt') return result
  return { ...result, text: `${result.text}\n\nPlanning root: ${ctx.target.planningRoot.path}` }
}
```

See the repository README for the full hook contract.

## Links

- Website: <https://www.openspecui.com>
- OpenSpec: <https://openspec.dev>
- Source and full documentation: <https://github.com/jixoai/openspecui>

MIT License — see the repository for details.

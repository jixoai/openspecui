<!--
Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
1. Document the current OpenSpec compatibility and project workflow.
2. Document serve, App-daemon, Direct Web, and static-export commands.
3. Document project hooks without hiding OpenSpec CLI authority.

Original request (2026-07-29): "补充 openspecui --web == openspecui serve --web；README 文档需要补充这些命令的介绍。"
Original request (2026-08-01): "v7不兼容1.6.x，明确要求必须使用 v1.7.x。"
Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
Original request (2026-10-25): "开工" — the OpenSpecUI 15 line for OpenSpec CLI 1.15.x (standalone distribution line).
Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。" — the OpenSpecUI 16 line for OpenSpec CLI 1.16.x.
Original request (2026-11-11): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。" — the OpenSpecUI 17 line for OpenSpec CLI 1.17.x.
Original request (2026-12-05): "我们不用做 18.0.0，直接一步到位，做 23.0.0+" / "18 是一个错误的版本号，你要理解我们版本映射关系" — OpenSpecUI 23 for OpenSpec CLI 2.3.x (the major encodes CLI major+minor).
2026-12-23 (update-openspec-cli-242): OpenSpecUI 24 for OpenSpec CLI 2.4.x; upgrade command advances to `@2.4`, 2.4.0–2.4.2 carry-forward wording recorded.
2027-01-01 (update-openspec-cli-25): OpenSpecUI 25 for OpenSpec CLI 2.5.x; upgrade command advances to `@2.5`, trackingFiles apply evidence and goose/zencoder shared delivery recorded.
-->

# OpenSpec UI

[English](./README.md) | [中文](./README-zh.md)

OpenSpecUI is a web interface for OpenSpec workflows (live mode + static export).

## Version Compatibility

| OpenSpecUI         | OpenSpec CLI line                                          |
| ------------------ | ---------------------------------------------------------- |
| `@latest` / `@^25` | current + supported: `>=2.5.0 <2.6.0`                      |
| `@^24` (legacy)    | current + supported: `>=2.4.0 <2.5.0`                      |
| `@^23` (legacy)    | current + supported: `>=2.3.0 <2.4.0`                      |
| `@^17` (legacy)    | current + supported: `>=1.17.0 <1.18.0`                    |
| `@^16` (legacy)    | current + supported: `>=1.16.0 <1.17.0`                    |
| `@^15` (legacy)    | current + supported: `>=1.15.0 <1.16.0`                    |
| `@^14` (legacy)    | current + supported: `>=1.14.0 <1.15.0`                    |
| `@^13` (legacy)    | current + supported: `>=1.13.0 <1.14.0`                    |
| `@^12` (legacy)    | current + supported: `>=1.12.0 <1.13.0`                    |
| `@^11` (legacy)    | current: `>=1.11.0 <1.12.0`; supported: `>=1.10.0 <1.12.0` |
| `@^9`              | current: `>=1.9.0 <1.10.0`; supported: `>=1.8.0 <1.10.0`   |
| `@^7`              | `>=1.7.0 <1.8.0`                                           |
| `@^6`              | current: `>=1.6.0 <1.7.0`; compatible: `>=1.7.0 <1.8.0`    |
| `@^5`              | current: `>=1.5.0 <1.6.0`; accepted: `>=1.4.0 <1.6.0`      |
| `@^4`              | current: `>=1.4.0 <1.5.0`; accepted: `>=1.3.0 <1.5.0`      |
| `@^3`              | `>=1.3.0 <1.4.0`                                           |
| `@^2`              | `>=1.2.0 <1.3.0`                                           |
| `@^1`              | `>=1.0.0 <1.2.0`                                           |

OpenSpecUI major versions encode OpenSpec CLI's major and minor: `1.7 -> 7`, `1.13 -> 13`,
`1.17 -> 17`, `2.3 -> 23`, `2.4 -> 24`, and now `2.5 -> 25`. OpenSpecUI 25 adapts OpenSpec CLI 2.5.x as a single-series
line: stable 2.5.x is current and recommended, and `2.6` is not pre-claimed — when it ships, admission is
a separately verified decision. OpenSpecUI 24 remains the historical 2.4.x product line, OpenSpecUI 23 the historical 2.3.x line, OpenSpecUI 17 the
historical 1.17.x line, OpenSpecUI 16 the historical 1.16.x line, OpenSpecUI 15 the historical 1.15.x line.

Legacy docs:

- 1.15: [`README-1.15.0.md`](./README-1.15.0.md)
- 1.14: [`README-1.14.0.md`](./README-1.14.0.md)
- 1.13: [`README-1.13.0.md`](./README-1.13.0.md)
- 1.12: [`README-1.12.0.md`](./README-1.12.0.md)
- 1.11: [`README-1.11.0.md`](./README-1.11.0.md)
- 1.9: [`README-1.9.0.md`](./README-1.9.0.md)
- 1.7: [`README-1.7.0.md`](./README-1.7.0.md)
- 1.6: [`README-1.6.0.md`](./README-1.6.0.md)
- 1.3: [`README-1.3.0.md`](./README-1.3.0.md)
- 1.2: [`README-1.2.0.md`](./README-1.2.0.md)
- 1.x UI / pre-1.2 CLI line: [`README-1.x.md`](./README-1.x.md)
- 0.16: [`README-0.16.0.md`](./README-0.16.0.md)

## Quick Start

```bash
# Recommended: run without global install
npx openspecui@latest
bunx openspecui@latest

# Optional: install globally
npm install -g openspecui
openspecui
```

Direct Project Web defaults to `http://localhost:3100` when that presentation is selected.

## OpenSpec CLI Compatibility

- OpenSpecUI 25 accepts stable OpenSpec CLI `>=2.5.0 <2.6.0` and recommends the 2.5 line.
- Stable 2.5.x is identified as the current line; this is a single-series window.
- OpenSpec CLI `<2.5.0` (including the whole 1.x history and the 2.0-2.4 lines below this floor),
  CLI `>=2.6.0`, and every prerelease are unsupported by OpenSpecUI 25 and blocked by default.
- The upstream npm package now requires Node.js `>=22.20.0`; the standalone binary does not use
  Node. The repository root declares the same floor for contributors and fixtures.
- If an incompatible CLI executable is available, the mismatch Dialog offers **Skip version check**.
  This bypass is held only by the current page runtime, clears on refresh/reopen, and does not
  create a compatibility promise.

OpenSpecUI 25 adapts OpenSpec CLI 2.5.x. This line adds one contract member: `instructions apply --json`
now requires `trackingFiles` — the absolute path of every existing file holding the change's tracked
tasks, each once (`[]` when no tracking is configured or no file exists yet; an unreadable tracked
file stays listed and also appears in `unavailableTrackingFiles`). The parsed `tasks` list is
deprecated and will be removed in the next major, but is still returned unchanged. The 2.5 line also
splits skill guidance into `references/` for eight workflow skills plus the router (default core installs 7 skills and
19 reference files; a custom all-workflow profile installs 13 skills and 24 reference files), makes
goose and zencoder universal shared-delivery tools, preserves CRLF/config comments on edits, and
distinguishes unreadable preset metadata as `preset_unreadable`. Presets and store checkouts carry
forward unchanged: a linked preset collection supplies a change's schema, context, rules, operation
guidance, and lifecycle actions, so a change may declare `preset:` instead of `schema:`; `store:`
accepts `{ id, checkout: dedicated }` and `store bind|unbind` manage the checkout; `update --dry-run
--json` carries the pinned `asks` fact and machine-wide `globalSkills` rows with per-file edit
classification. `preset *` (no `--json`) and the checkout lifecycle remain CLI-owned; OpenSpecUI reads
and preserves the declarations without creating or binding checkouts. Agent skills come from one global
install: a
universal tool reads the shared `~/.agents/skills` tree, and every other tool reads its own global
folder from the installer catalog (a project may still keep its own copy). Command files are no
longer generated at all, so `delivery` is a retired key that older configs may still carry and
OpenSpecUI presents as evidence rather than a lever. The admitted
inventory is 87 tools — 49 registry-declared plus 38 supplied by the upstream installer catalog —
with Amazon Q Developer retired in favour of Kiro; upstream added no tools in 2.4.0–2.5.0.
Generator provenance moves from a `SKILL.md`
stamp to the installer's `~/.agents/.skill-lock.json`, which OpenSpecUI reads so a fresh install is
not misreported as stale. The 2.3 line adds one command group, `lifecycle`, whose resolved actions
attach to workflow hooks; OpenSpecUI decodes them as typed evidence without gating apply state.
`update --dry-run`/`--json` and `openspec install` remain CLI-owned surfaces; standalone CLI installs
are installed and upgraded with `openspec install` (`openspec update` remains the project
instruction-file updater). Never switch an install to a different method on your own.

Upgrade CLI:

```bash
npm install -g @fission-ai/openspec@2.5
```

Standalone CLI installs instead follow the CLI's own distribution commands:

```bash
openspec install
```

## Common Flows

### Serve a project

```bash
openspecui
openspecui ./my-project
openspecui serve ./my-project
openspecui --port 3200
```

The bare command is an alias for `serve`. Each `serve` process owns its project Server. If an App
daemon is already running, the project is added to its **Workspaces**. Otherwise an interactive
terminal asks `Start OpenSpecUI App? [Y/n]`; non-interactive execution opens Direct Project Web.

### App daemon and explicit presentation

```bash
# Serve this project through the local App daemon (native OpenTray by default)
openspecui --app
openspecui serve --app

# Open Direct Project Web; also attach to an already-running daemon
openspecui --web
openspecui serve --web
openspecui serve --no-open

# Manage only the user-level App daemon, never project Servers
openspecui start
openspecui start --web
openspecui stop
openspecui restart
openspecui restart --web
```

Daemon host mode is fixed at startup: native uses a retained OpenTray window; `--web` uses the
Browser host. If a repeated `start` explicitly requests another mode, use the exact `restart`
command reported by the CLI. `serve --no-open` performs no prompt, daemon start, Workspace
registration, or Browser opening. URL-valued App mode and project-level shell-location settings are
no longer supported; the daemon serves the App shell bundled with the same CLI release. Every
Workspace tab can ask the daemon to open its current backend in the system browser without exposing
the backend URL as page-controlled input.

### Static export

```bash
openspecui export -o ./dist
openspecui export -o ./dist --base-path /docs --clean
```

### Nix

```bash
nix run github:jixoai/openspecui -- --help
nix develop
```

## Project Hooks

OpenSpecUI can load project-local hooks from `openspec/openspecui.hooks.ts`.
Hooks are intentionally kept outside `openspec/.openspecui.json` so executable project behavior
does not pollute persisted UI configuration.

Install-time types are available from the CLI package:

```ts
import type { OnReadDocumentHookV1, OnRunWorkflowHookV2 } from 'openspecui/hooks'
```

### `onReadDocument`

Use `onReadDocument` when a project needs to project OpenSpec markdown differently for UI
consumers without rewriting source files. Typical use cases include resolving requirement IDs from
another file, translating markdown for readers, or adding derived context for search/export.

```ts
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { OnReadDocumentHookV1 } from 'openspecui/hooks'

export const onReadDocument: OnReadDocumentHookV1 = async (ctx, read) => {
  const result = await read()
  if (ctx.document.kind !== 'spec') return result

  const glossaryPath = join(ctx.projectDir, 'openspec', 'glossary.md')
  const glossary = await readFile(glossaryPath, 'utf-8')

  return {
    ...result,
    markdown: `${result.markdown}\n\n---\n\n${glossary}`,
    watchFiles: [glossaryPath],
  }
}
```

`onReadDocument` runs server-side in OpenSpecUI V1. It applies to processed document reads for
live views, search, and static export. Source reads stay raw and audit-safe, so editing,
validation, and source inspection still use the original OpenSpec files.

### `onRunWorkflow`

Use `onRunWorkflow` to adjust the final OPSX invocation payload before OpenSpecUI hands it to an
agent or command runner. OpenSpec CLI remains the source of truth for workflow status,
instructions, schemas, validation, and archive behavior.

```ts
import type { OnRunWorkflowHookV2 } from 'openspecui/hooks'

export const onRunWorkflow: OnRunWorkflowHookV2 = async (ctx, run) => {
  const result = await run()
  if (result.kind !== 'agent-prompt') return result

  return {
    ...result,
    text: `${result.text}\n\nPlanning root: ${ctx.target.planningRoot.path}\nProject policy: include security impact in the final summary.`,
  }
}
```

If a hook throws, OpenSpecUI falls back to the default result and attaches diagnostics instead of
blocking the UI.

## Key Features

- Dashboard for specs/changes/tasks status
- Config/Schema viewers and editors
- OPSX compose panel for change actions
- Multi-tab PTY terminal (xterm + ghostty-web)
- Search in live mode and static mode
- Static snapshot export for docs hosting
- Project-local hooks for document projection and OPSX invocation customization

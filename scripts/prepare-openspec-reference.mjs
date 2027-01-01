#!/usr/bin/env node
/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Initialize the pinned OpenSpec reference submodule for clean CI checkouts.
 * 2. Build the ignored CLI distribution consumed by pinned integration fixtures.
 * 3. Reject submodule drift before any fixture can execute a different upstream revision.
 * 4. Invoke pnpm through a Windows-safe executable or quoted command-shim boundary.
 * 5. Hide subprocess console windows (`windowsHide`) for uniform hidden-console execution on Windows.
 *
 * Original request (2026-08-14): "在Windows平台上，执行命令总是会弹出cmd窗口，你先调查一下原因"
 * Original request (2026-07-20): "Clean CI must build the pinned references/openspec CLI before
 * the Fast Gate and pinned integration fixtures use bin/openspec.js."
 * Original request (2026-08-03): release OpenSpecUI 7.0.0 against the pinned OpenSpec CLI 1.7 source.
 * Windows correction (2026-08-04): Node never executes pnpm.cmd directly.
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作。"
 * Original request (2026-09-12): rotate the reference pin from v1.12.0 (e062b957) to the released
 * v1.13.0 tag (9d4e5974) for the OpenSpecUI 13 adaptation line.
 * Original request (2026-09-17): rotate the reference pin from v1.13.0 (9d4e5974) to the released
 * v1.13.1 patch tag (634c557) inside the unchanged v13 window (in-window patch rotation).
 * Original request (2026-09-26): rotate the reference pin from v1.13.1 (634c557) to the released
 * v1.13.2 patch tag (db230978) inside the unchanged v13 window (in-window patch rotation).
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 *   — rotate the reference pin from v1.13.2 (db230978) to the released v1.14.0 tag (94ca9c1e)
 *   for the OpenSpecUI 14 adaptation line.
 * Original request (2026-10-06): "官方发布了 v1.14.1，请按照规范更新跟进这个版本"
 *   — rotate the reference pin from v1.14.0 (94ca9c1e) to the released v1.14.1 patch tag
 *   (87c3595) inside the unchanged v14 window (in-window patch rotation). This also repairs
 *   the recorded gitlink regression where the 2026-10-02 release commit (06dec8b9) reverted
 *   the submodule pointer to v1.13.0; the PR-time guard below rejects that drift.
 * Original request (2026-10-16): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — rotate the reference pin from v1.14.1 (87c3595) to the released v1.14.2 patch tag
 *   (f80d860f) inside the unchanged v14 window (in-window patch rotation).
 * Original request (2026-10-24): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — rotate the reference pin from v1.14.2 (f80d860f) to the released v1.14.3 patch tag
 *   (c794978f) inside the unchanged v14 window (in-window patch rotation).
 * 2026-10-25 (target-openspec-cli-15-line Slice 4): rotate the reference pin from v1.14.3
 *   (c794978f) to the released v1.15.0 tag (8e0288df) opening the OpenSpecUI 15 line.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — rotate the reference pin from v1.15.0 (8e0288df) to the released v1.16.0 tag
 *   (27c05157) opening the OpenSpecUI 16 line.
 * Original request (2026-11-07): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — in-window patch rotation moves the pin from v1.16.0 (27c05157) to the released
 *   v1.16.1 tag (0fa4a970) inside the unchanged v16 window.
 * Original request (2026-11-11): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — the v17 admission line moves the pin from v1.16.1 (0fa4a970) to the released v1.17.0 tag
 *   (579fcac5) and opens the `>=1.17.0 <1.18.0` window.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation moves the pin from
 *   v2.4.1 (28818247) to the released v2.4.2 tag (4f28a56a) inside the unchanged v24 window.
 * 2027-01-01 (update-openspec-cli-25): the v25 admission line moves the pin from v2.4.2
 *   (4f28a56a) to the released v2.5.0 tag (7c853de7) and opens the `>=2.5.0 <2.6.0` window.
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { resolvePnpmInvocation } from './lib/pnpm-invocation.mjs'

const REPOSITORY_ROOT = process.cwd()
const REFERENCE_PATH = resolve(REPOSITORY_ROOT, 'references/openspec')
const EXPECTED_COMMIT = '7c853de78c51fc31a2728296f38eae754b9798d5'
const CLI_DIST_PATH = resolve(REFERENCE_PATH, 'dist/cli/index.js')

function run(command, args, options = {}) {
  execFileSync(command, args, {
    cwd: REPOSITORY_ROOT,
    stdio: 'inherit',
    windowsHide: true,
    ...options,
  })
}

function capture(command, args, cwd = REPOSITORY_ROOT) {
  return execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  }).trim()
}

function runPnpm(args, options = {}) {
  const invocation = resolvePnpmInvocation(args)
  run(invocation.command, invocation.args, {
    ...options,
    windowsVerbatimArguments: invocation.windowsVerbatimArguments,
  })
}

run('git', ['submodule', 'update', '--init', 'references/openspec'])

const actualCommit = capture('git', ['-C', 'references/openspec', 'rev-parse', 'HEAD'])
if (actualCommit !== EXPECTED_COMMIT) {
  throw new Error(
    `references/openspec must remain pinned to ${EXPECTED_COMMIT}, but resolved ${actualCommit}.`
  )
}

console.log(`[openspec-ref-prepare] pinned SHA ${actualCommit}`)

// No `--ignore-workspace` here: upstream v1.13.0 declares its dependency overrides in the submodule's own
// pnpm-workspace.yaml (moved out of package.json), and that flag makes pnpm ignore the file entirely, so
// the frozen install dies with ERR_PNPM_LOCKFILE_CONFIG_MISMATCH. The submodule's own workspace file makes
// it its own install root, so parent-workspace discovery was never the concern this flag protected.
runPnpm(['install', '--frozen-lockfile', '--ignore-scripts'], {
  cwd: REFERENCE_PATH,
})
runPnpm(['run', 'build'], { cwd: REFERENCE_PATH })

if (!existsSync(CLI_DIST_PATH)) {
  throw new Error(`Pinned OpenSpec build did not produce ${CLI_DIST_PATH}.`)
}

console.log(`[openspec-ref-prepare] built ${CLI_DIST_PATH}`)

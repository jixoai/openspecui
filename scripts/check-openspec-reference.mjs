/**
 * Orthogonal intents (updated 2026-12-07 Asia/Shanghai):
 * 1. Fail CI unless the OpenSpec reference checkout resolves to the exact pinned commit.
 * 2. Invoke Git through a shell-independent argument vector.
 *
 * Original request (2026-07-14): "Update references/openspec."
 * Original request (2026-08-04): "Make equivalent package scripts work on Windows."
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-10-29): "检查一下上游openspec是否发布新版本，如果我们按照规范跟进更新"
 *   — repair this guard alongside the v1.15.0 pin rotation: it still asserted the v1.9
 *   describe pattern (a stale fake green gate since the v10 line) and now rejects any
 *   checkout outside v1.16.x.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — the describe pattern rotates with the v1.16.1 pin (this guard was fake-green on a
 *   post-tag checkout because "v1.15.0-19-g27c05157" still matched the old prefix).
 * 2026-11-11 (update-openspec-cli-17): the series-level `--match` pattern and describe guard
 *   rotate to v1.17.*; exact-pin ownership stays with the EXPECTED_COMMIT guards.
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 *   — the prefix heuristic is retired entirely. Measured: a v2.3.0 checkout answered
 *   "v1.17.0-46-g1cd87c4e", which satisfied the `v1.17.` prefix, so the flagship pin gate was
 *   green while the reference sat on another major. The guard now asserts the exact commit it
 *   reads from prepare-openspec-reference.mjs, the same constant the build enforces.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

function run(args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  }).trim()
}

/** The single pinned commit, read from the same constant the build script enforces. */
function readExpectedCommit() {
  const prepare = readFileSync('scripts/prepare-openspec-reference.mjs', 'utf8')
  const match = prepare.match(/const EXPECTED_COMMIT = '([0-9a-f]{40})'/)
  if (!match) {
    throw new Error('scripts/prepare-openspec-reference.mjs declares no EXPECTED_COMMIT.')
  }
  return match[1]
}

try {
  if (!existsSync('references/openspec/.git')) {
    run(['submodule', 'update', '--init', 'references/openspec'])
  }
  // Assert the exact pinned commit, not a series prefix on `describe`. A prefix check is
  // satisfiable by a pre-tag describe of the *previous* line (measured: a v2.3.0 checkout
  // answered "v1.17.0-46-g1cd87c4e" and passed a `v1.17.` guard), so the flagship pin gate
  // could be green while the reference sat on another major.
  const head = run(['-C', 'references/openspec', 'rev-parse', 'HEAD'])
  const expected = readExpectedCommit()
  if (head !== expected) {
    throw new Error(`references/openspec must point to ${expected}, but HEAD is "${head}".`)
  }
  console.log(`[openspec-ref-check] OK: ${head} (${expected})`)
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`[openspec-ref-check] ${message}`)
  process.exit(1)
}

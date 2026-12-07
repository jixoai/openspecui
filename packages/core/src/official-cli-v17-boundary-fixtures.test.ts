/**
 * Orthogonal intents (updated 2026-12-07 Asia/Shanghai):
 * 1. Prove the just-retired boundary line's executable identity: the retained
 *    `openspec-cli-117` alias prints exactly 1.17.0, the line the v23 gate revoked.
 * 2. Prove the production v23 gate classifies 1.17.0 as `unsupported`, so the single-series
 *    window cannot silently re-admit the retired line.
 * 3. Record the 2.3 physical model as absent on the boundary executable: no `lifecycle` command,
 *    `init --tools=claude` writes project command files, and no shared `$HOME/.agents/skills`
 *    tree appears. This proves what 2.3 introduced; it never asserts a 1.17-era member vanished.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 * 2026-12-07 (target/openspec-cli-2): the boundary rotates from the retired 1.16 line to the
 *   just-retired 1.17 line, and the third check moves from 1.17's command reconcile to the 2.3
 *   shared-skills/lifecycle model.
 */
import { execFile } from 'node:child_process'
import { mkdir, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
} from './__tests__/official-cli-v17-fixtures.js'
import { classifyOpenSpecCliVersion } from './openspec-compat.js'

/** The just-retired below-admitted boundary executable kept through the openspec-cli-117 alias. */
const RETIRED_V17_BIN = resolve(
  import.meta.dirname,
  '../node_modules/openspec-cli-117/bin/openspec.js'
)

interface BoundaryRunResult {
  exitCode: number
  stdout: string
  stderr: string
}

function runRetiredV17Openspec(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<BoundaryRunResult> {
  return new Promise((complete) => {
    execFile(
      process.execPath,
      [RETIRED_V17_BIN, ...args],
      { cwd, env, maxBuffer: 4 * 1024 * 1024, timeout: 30_000, windowsHide: true },
      (error, stdout, stderr) => {
        complete({
          exitCode: typeof error?.code === 'number' ? error.code : error ? 1 : 0,
          stdout,
          stderr,
        })
      }
    )
  })
}

describe('pinned OpenSpec 1.17 boundary fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  it('prints the exact line identity for the boundary executable', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-117-boundary-identity')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    // Exact equality, never a prefix: the provenance guard must fail if the alias ever
    // resolves to another 1.17 patch or to the admitted 2.3 line.
    const version = await runRetiredV17Openspec(['--version'], project, env)
    expect(version.exitCode, version.stdout + '\n' + version.stderr).toBe(0)
    expect(version.stdout.trim()).toBe('1.17.0')
  }, 60_000)

  it('classifies the retired 1.17.0 line as unsupported under the v23 gate', () => {
    const compatibility = classifyOpenSpecCliVersion('1.17.0')
    expect(compatibility.status).toBe('unsupported')
    expect(compatibility.supported).toBe(false)
    expect(compatibility.recommended).toBe(false)
    expect(compatibility.message).toContain('>=2.3.0 <2.4.0')
  })

  it('lacks the 2.3 lifecycle command', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-117-boundary-lifecycle')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const lifecycle = await runRetiredV17Openspec(
      ['lifecycle', 'actions', '--json'],
      project,
      env
    )
    expect(lifecycle.exitCode).not.toBe(0)
    expect(`${lifecycle.stdout}${lifecycle.stderr}`).toMatch(/unknown command/i)
  }, 60_000)

  it('delivers project command files instead of the shared global skills tree', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-117-boundary-delivery')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runRetiredV17Openspec(
      ['init', project, '--tools=claude'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    // The retired line's physical model: project command files, no shared global tree.
    const commandFiles = (await readdir(join(project, '.claude', 'commands', 'opsx'))).sort()
    expect(commandFiles).toEqual([
      'apply.md',
      'archive.md',
      'explore.md',
      'propose.md',
      'sync.md',
      'update.md',
    ])
    // The 2.3 installer lock, which records the shared global install, does not exist here.
    const { access } = await import('node:fs/promises')
    await expect(
      access(join(env.HOME ?? '', '.agents', '.skill-lock.json'))
    ).rejects.toThrow()
  }, 60_000)
})

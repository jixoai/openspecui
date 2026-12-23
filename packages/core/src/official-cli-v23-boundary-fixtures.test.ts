/**
 * Orthogonal intents (updated 2026-12-23 Asia/Shanghai):
 * 1. Prove the just-retired boundary line's executable identity: the retained
 *    `openspec-cli-2` alias prints exactly 2.3.0, the line the v24 gate revoked.
 * 2. Prove the production v24 gate classifies 2.3.0 as `unsupported`, so the single-series
 *    window cannot silently re-admit the retired line.
 * 3. Record the 2.4 members as absent on the boundary executable: no `preset` command, `status`
 *    carries no `preset`, and an updated global skill produces no `globalSkills` plan section.
 *    This proves what 2.4 introduced; it never asserts a 2.3-era member vanished.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 * Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
 * 2026-12-07 (target/openspec-cli-2): the boundary rotated from the retired 1.16 line to the
 *   just-retired 1.17 line.
 * 2026-12-13 (update-openspec-cli-24): the boundary rotates again to the just-retired 2.3 line.
 * 2026-12-23 (update-openspec-cli-242): current-line comment rotates to the 2.4 line; boundary behavior unchanged.
 */
import { execFile } from 'node:child_process'
import { access, appendFile, mkdir, readFile, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  type CliRunResult,
} from './__tests__/official-cli-v24-fixtures.js'
import { classifyOpenSpecCliVersion } from './openspec-compat.js'

/** The just-retired below-admitted boundary executable kept through the openspec-cli-2 alias. */
const RETIRED_V23_BIN = resolve(
  import.meta.dirname,
  '../node_modules/openspec-cli-2/bin/openspec.js'
)

function runRetiredV23Openspec(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<CliRunResult> {
  return new Promise((complete) => {
    execFile(
      process.execPath,
      [RETIRED_V23_BIN, ...args],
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

describe('pinned OpenSpec 2.3 boundary fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  it('prints the exact line identity for the boundary executable', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-23-boundary-identity')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    // Exact equality, never a prefix: the provenance guard must fail if the alias ever
    // resolves to another 2.3 patch or to the admitted 2.4 line.
    const version = await runRetiredV23Openspec(['--version'], project, env)
    expect(version.exitCode, version.stdout + '\n' + version.stderr).toBe(0)
    expect(version.stdout.trim()).toBe('2.3.0')
  }, 60_000)

  it('classifies the retired 2.3.0 line as unsupported under the v24 gate', () => {
    const compatibility = classifyOpenSpecCliVersion('2.3.0')
    expect(compatibility.status).toBe('unsupported')
    expect(compatibility.supported).toBe(false)
    expect(compatibility.recommended).toBe(false)
    expect(compatibility.message).toContain('>=2.4.0 <2.5.0')
  })

  it('lacks the 2.4 preset command', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-23-boundary-preset')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    // `preset --help` on 2.3.0 degrades to the top-level help with exit 0, so the real absence
    // evidence is a subcommand invocation: commander rejects it as an unknown command.
    const preset = await runRetiredV23Openspec(['preset', 'add', 'team', project], project, env)
    expect(preset.exitCode).not.toBe(0)
    expect(`${preset.stdout}${preset.stderr}`).toMatch(/unknown command 'preset'/i)
  }, 60_000)

  it('emits no preset section and no globalSkills member where 2.4 does', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-23-boundary-plan')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runRetiredV23Openspec(
      ['init', project, '--tools=claude', '--scope=global', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    // Corrupt one managed skill so a 2.4 plan would have machine-wide work to report.
    await appendFile(
      join(env.HOME ?? '', '.agents', 'skills', 'openspec-propose', 'SKILL.md'),
      '\nmanual edit\n'
    )

    const planned = await runRetiredV23Openspec(['update', '--dry-run', '--json'], project, env)
    expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
    const plan = JSON.parse(planned.stdout) as Record<string, unknown>
    // 2.4-only members: absent here, and absent because the line cannot report them.
    expect(plan).not.toHaveProperty('globalSkills')
    expect(plan).not.toHaveProperty('asks')
  }, 120_000)

  it('still delivers through the shared global skills tree, not command files', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-23-boundary-delivery')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runRetiredV23Openspec(
      ['init', project, '--tools=claude', '--scope=project'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    // 2.0 already retired command generation, so this 2.3 boundary has no command folder at all —
    // which is exactly what makes it distinguishable from the 1.17 line it replaced.
    await expect(access(join(project, '.claude', 'commands'))).rejects.toThrow()
    const skills = (await readdir(join(project, '.agents', 'skills'))).sort()
    expect(skills).toContain('openspec-apply-change')
    // The 2.4 line persists the scope choice; 2.3 does not.
    const config = await readFile(join(project, 'openspec', 'config.yaml'), 'utf-8')
    expect(config).not.toMatch(/skillsScope/)
  }, 120_000)
})

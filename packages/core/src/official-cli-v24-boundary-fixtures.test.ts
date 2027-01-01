/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the just-retired boundary line's executable identity: the retained
 *    `openspec-cli-24` alias prints exactly 2.4.2, the line the v25 gate revoked.
 * 2. Prove the production v25 gate classifies 2.4.2 as `unsupported`, so the single-series
 *    window cannot silently re-admit the retired 2.4 line.
 * 3. Record 2.5-only observables as absent on the 2.4.2 boundary executable: `instructions
 *    apply --json` carries no `trackingFiles`, single-line malformed flow/JSON preset metadata
 *    reports `change_error` instead of `preset_unreadable` (multi-line malformed metadata
 *    already answers `preset_unreadable` on both lines), the only reference-bearing skills are the
 *    old router + Explore pair (5 files), and goose/zencoder deliver through their own
 *    project folders (`own-files`) rather than the shared `.agents` tree. This proves what
 *    2.5 introduced; it never asserts a 2.4-era member vanished.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 * Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
 * Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 * 2027-01-01 (update-openspec-cli-25): the boundary suite rotates from the retired 2.3 line to
 *   the just-retired 2.4 line (`openspec-cli-24` = 2.4.2); only 2.5-only absence is asserted.
 */
import { execFile } from 'node:child_process'
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  type CliRunResult,
} from './__tests__/official-cli-v25-fixtures.js'
import { classifyOpenSpecCliVersion } from './openspec-compat.js'

/** The just-retired below-admitted boundary executable kept through the openspec-cli-24 alias. */
const RETIRED_V24_BIN = resolve(
  import.meta.dirname,
  '../node_modules/openspec-cli-24/bin/openspec.js'
)

function runRetiredV24Openspec(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<CliRunResult> {
  return new Promise((complete) => {
    execFile(
      process.execPath,
      [RETIRED_V24_BIN, ...args],
      { cwd, env, maxBuffer: 4 * 1024 * 1024, timeout: 60_000, windowsHide: true },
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

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

describe('pinned OpenSpec 2.4 boundary fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  it('prints the exact line identity for the boundary executable', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-boundary-identity')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    // Exact equality, never a prefix: the provenance guard must fail if the alias ever
    // resolves to another 2.4 patch or to the admitted 2.5 line.
    const version = await runRetiredV24Openspec(['--version'], project, env)
    expect(version.exitCode, version.stdout + '\n' + version.stderr).toBe(0)
    expect(version.stdout.trim()).toBe('2.4.2')
  }, 60_000)

  it('classifies the retired 2.4.2 line as unsupported under the v25 gate', () => {
    const compatibility = classifyOpenSpecCliVersion('2.4.2')
    expect(compatibility.status).toBe('unsupported')
    expect(compatibility.supported).toBe(false)
    expect(compatibility.recommended).toBe(false)
    expect(compatibility.message).toContain('>=2.5.0 <2.6.0')
  })

  it('emits no trackingFiles member where 2.5.0 requires it', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-boundary-trackingfiles')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runRetiredV24Openspec(
      ['init', project, '--tools=none', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    const created = await runRetiredV24Openspec(
      ['new', 'change', 'boundary-tracking'],
      project,
      env
    )
    expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
    await writeFile(
      join(project, 'openspec', 'changes', 'boundary-tracking', 'proposal.md'),
      '# Proposal\n\nBoundary tracking absence.\n'
    )
    await writeFile(
      join(project, 'openspec', 'changes', 'boundary-tracking', 'tasks.md'),
      '# Tasks\n\n- [ ] Boundary step\n'
    )

    const apply = await runRetiredV24Openspec(
      ['instructions', 'apply', '--change', 'boundary-tracking', '--json'],
      project,
      env
    )
    expect(apply.exitCode, apply.stdout + '\n' + apply.stderr).toBe(0)
    const payload = JSON.parse(apply.stdout) as Record<string, unknown>
    // 2.5-only member: absent here, and absent because the line cannot report it.
    expect(Object.hasOwn(payload, 'trackingFiles')).toBe(false)
  }, 120_000)

  it('reports single-line malformed flow preset metadata as change_error instead of preset_unreadable', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-boundary-preset')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runRetiredV24Openspec(
      ['init', project, '--tools=none', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    const created = await runRetiredV24Openspec(['new', 'change', 'broken-preset'], project, env)
    expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
    await writeFile(
      join(project, 'openspec', 'changes', 'broken-preset', '.openspec.yaml'),
      '{preset: strict-tdd, goal: [\n'
    )

    const status = await runRetiredV24Openspec(
      ['status', '--change', 'broken-preset', '--json'],
      project,
      env
    )
    expect(status.exitCode).not.toBe(0)
    const payload = JSON.parse(status.stdout) as { status?: Array<{ code?: string }> }
    expect(payload.status?.[0]?.code).toBe('change_error')
  }, 120_000)

  it('delivers only the old router and Explore reference pair where 2.5.0 carries 19 reference files', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-boundary-reference-files')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runRetiredV24Openspec(
      ['init', project, '--tools', 'claude', '--scope', 'project'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    const skillRoot = join(project, '.agents', 'skills')
    // 2.4.2 installs the same 7 default-core skills, but only Explore and the router carry
    // reference directories (5 files together); the 2.5-introduced apply/archive/propose/
    // sync/update reference files are absent.
    expect(await pathExists(join(skillRoot, 'openspec-apply-change', 'references'))).toBe(false)
    expect(await pathExists(join(skillRoot, 'openspec-archive-change', 'references'))).toBe(false)
    expect(await pathExists(join(skillRoot, 'openspec-propose', 'references'))).toBe(false)
    expect(await pathExists(join(skillRoot, 'openspec-sync-specs', 'references'))).toBe(false)
    expect(await pathExists(join(skillRoot, 'openspec-update-change', 'references'))).toBe(false)
    const exploreText = await readFile(join(skillRoot, 'openspec-explore', 'SKILL.md'), 'utf8')
    expect(exploreText).toContain('references: "ca4737a31c3c"')
    expect(exploreText).not.toContain('references: "4855701395ca"')
  }, 120_000)

  it('delivers goose and zencoder through their own project folders, not only the shared tree', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-boundary-goose-zencoder')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runRetiredV24Openspec(
      ['init', project, '--tools', 'goose,zencoder', '--scope', 'project'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    // 2.4.2 writes the per-tool own folders beside the shared `.agents` tree; 2.5.0 writes
    // only the shared tree and marks both tools plain.
    expect(await pathExists(join(project, '.goose', 'skills'))).toBe(true)
    expect(await pathExists(join(project, '.zencoder', 'skills'))).toBe(true)
    const target = await readFile(join(project, '.agents', 'skills', '.openspec-target'), 'utf8')
    expect(target).toContain('goose own-files')
    expect(target).toContain('zencoder own-files')
  }, 120_000)
})

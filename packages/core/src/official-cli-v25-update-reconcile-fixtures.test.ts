/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the 2.3+ command-file reconcile as an executable fact over a real 1.17-era project:
 *    the CLI removes the five untouched generated command files, keeps the hand-edited one,
 *    and reports both the removal count and the kept path. 2.0 retired command generation,
 *    so this reconcile is now unconditional — `delivery` is read but changes nothing.
 * 2. Prove the same reconcile runs on `init` (OpenSpecUI's "Initialize selected Agents" action
 *    re-runs init), so an update-only proof would not cover that path.
 * 3. Prove a legacy tool root (Antigravity's `.agent/workflows`) is detected as a configured
 *    tool on 2.3 and the run converges its skills, while the boundary line needs `--force` to
 *    reach the same end state. The pre-2.0 plan row shape (`.agents/workflows/<file>` as an
 *    `add`) no longer exists, because 2.3 has no command surface to migrate into.
 * 4. Assert both the file-system state and the human-readable stdout; exit codes alone are not
 *    evidence that the reconcile kept or removed the right file.
 *
 * Original request (2026-11-11): "开工" — update-openspec-cli-17 Slice 2 fixture matrix.
 * 2026-11-11 (update-openspec-cli-17): created as the positive proof for the 1.17 update
 *   reconcile and command-file deprecation notice.
 * 2026-12-07 (target/openspec-cli-2): 2.4 real behavior removed the deprecation notice entirely
 *   (there is nothing left to deprecate — command generation is gone), renamed the removal
 *   wording to `(OpenSpec 2.0 installs skills only)`, made `config set delivery skills` inert,
 *   and changed the legacy-migration plan rows. Measured against the pinned binary on
 *   projects initialized by 1.17.0, so the fixture still proves the reconcile over the exact
 *   on-disk state a real upgrade meets.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { execFile } from 'node:child_process'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  PINNED_OPENSPEC_V25_VERSIONS,
  createPinnedFixtureRoot,
  expectPinnedVersion,
  parsePinnedJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
} from './__tests__/official-cli-v25-fixtures.js'
import { CliUpdatePlanSchema } from './cli-contracts/workflow.js'

/** The retained historical carry-forward executable (1.17.0), used as the pre-2.0 project writer.
 * Under the v25 gate the below-admitted boundary is `openspec-cli-24` (2.4.2); this control stays
 * because 1.17.0 writes the legacy command files the 2.5 reconcile proof needs on disk. */
const BOUNDARY_V17_BIN = resolve(
  import.meta.dirname,
  '../node_modules/openspec-cli-117/bin/openspec.js'
)

function runBoundary(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  return new Promise((complete) => {
    execFile(
      process.execPath,
      [BOUNDARY_V17_BIN, ...args],
      { cwd, env, maxBuffer: 4 * 1024 * 1024, timeout: 120_000, windowsHide: true },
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

const COMMAND_DIR = join('.claude', 'commands', 'opsx')
const EDITED_COMMAND_PATH = '.claude/commands/opsx/apply.md'

const ALL_COMMAND_FILES = [
  'apply.md',
  'archive.md',
  'explore.md',
  'propose.md',
  'sync.md',
  'update.md',
]

describe('pinned OpenSpec 2.5 update reconcile fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`keeps a hand-edited command while removing the other five on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-update-reconcile-kept`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)

      // The 1.17 executable writes the six command files 2.3 no longer generates, which is the
      // exact on-disk state an upgrade from the previous line meets. Writing that state by hand
      // would prove the reconcile against a fixture upstream never produced.
      const legacyInit = await runBoundary(['init', project, '--tools=claude'], project, env)
      expect(legacyInit.exitCode, legacyInit.stdout + '\n' + legacyInit.stderr).toBe(0)

      const commandDir = join(project, COMMAND_DIR)
      const before = (await readdir(commandDir)).sort()
      expect(before).toEqual(ALL_COMMAND_FILES)

      const editedCommand = join(project, EDITED_COMMAND_PATH)
      const original = await readFile(editedCommand, 'utf8')
      await writeFile(editedCommand, original + '\n<!-- hand edit -->\n')

      const updated = await runPinnedOpenspec(version, ['update'], project, env)
      expect(updated.exitCode, updated.stdout + '\n' + updated.stderr).toBe(0)

      // File-system proof: exactly five of the six generated files are gone and the edited
      // command survives with its edit intact.
      const after = (await readdir(commandDir)).sort()
      expect(after).toEqual(['apply.md'])
      const removed = before.filter((name) => !after.includes(name))
      expect(removed).toHaveLength(5)
      expect(await readFile(editedCommand, 'utf8')).toBe(original + '\n<!-- hand edit -->\n')

      // Stdout proof: the reconcile reports what it removed and names the kept path. The 1.x
      // `(delivery: skills)` suffix is gone because 2.0 installs skills only, on every delivery
      // setting.
      expect(updated.stdout).toContain(
        'Removed: 5 command files (OpenSpec 2.0 installs skills only)'
      )
      expect(updated.stdout).toContain(
        'Kept 1 command file that does not match what OpenSpec generated'
      )
      // The CLI prints the path with the host separator, so normalize before matching: a
      // POSIX-only assertion passes here and fails the Windows gate (repo lesson, twice now).
      expect(updated.stdout.replace(/\\/g, '/')).toContain(EDITED_COMMAND_PATH)

      // The deprecated `delivery` key is still writable but no longer a lever; the command
      // reconcile above already proves the answer does not depend on it.
      const configured = await runPinnedOpenspec(
        version,
        ['config', 'set', 'delivery', 'skills'],
        project,
        env
      )
      expect(configured.exitCode, configured.stdout + '\n' + configured.stderr).toBe(0)
      expect(configured.stdout).toContain('delivery no longer changes anything')
    }, 120_000)

    it(`reconciles the same way on init as on update on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-init-reconcile`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      const legacyInit = await runBoundary(['init', project, '--tools=claude'], project, env)
      expect(legacyInit.exitCode, legacyInit.stdout + '\n' + legacyInit.stderr).toBe(0)

      const editedCommand = join(project, EDITED_COMMAND_PATH)
      const original = await readFile(editedCommand, 'utf8')
      await writeFile(editedCommand, original + '\n<!-- init edit -->\n')

      // OpenSpecUI's "Initialize selected Agents" action re-runs init, so the reconcile must
      // hold on this path too: a plain update-only proof would not cover it.
      const reinitialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=claude'],
        project,
        env
      )
      expect(reinitialized.exitCode, reinitialized.stdout + '\n' + reinitialized.stderr).toBe(0)
      expect(reinitialized.stdout).toContain(
        'Removed: 5 command files (OpenSpec 2.0 installs skills only)'
      )
      expect(reinitialized.stdout).toContain('Kept 1 command file')
      expect(await readdir(join(project, COMMAND_DIR))).toEqual(['apply.md'])
      expect(await readFile(editedCommand, 'utf8')).toBe(original + '\n<!-- init edit -->\n')
    }, 120_000)

    it(`detects a legacy command root as a configured tool and converges its skills on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-legacy-tool-detection`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      // A legacy Antigravity root: `.agent/workflows` predates the `.agents` migration. It is one
      // of Antigravity's detection paths, so this folder alone makes the tool "configured" and
      // the skills get written for it without any `--tools` selection.
      const legacyRoot = join(project, '.agent', 'workflows')
      await mkdir(legacyRoot, { recursive: true })
      await writeFile(join(legacyRoot, 'opsx-explore.md'), '# legacy command\n')

      const planned = await runPinnedOpenspec(
        version,
        ['update', '--dry-run', '--json'],
        project,
        env
      )
      expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
      const plan = parsePinnedJson(planned, (payload) => CliUpdatePlanSchema.parse(payload))
      // 2.3 has no command surface, so a plan can only report the shared skill files. A row under
      // `.agents/workflows/` would claim a command migration that no longer exists.
      expect(plan.changes.some((change) => change.path.includes('workflows'))).toBe(false)

      // The legacy file is evidence, not a file to overwrite: it survives the run untouched.
      const updated = await runPinnedOpenspec(version, ['update'], project, env)
      expect(updated.exitCode, updated.stdout + '\n' + updated.stderr).toBe(0)
      expect(await readdir(legacyRoot)).toEqual(['opsx-explore.md'])
      expect(await readFile(join(legacyRoot, 'opsx-explore.md'), 'utf8')).toBe('# legacy command\n')

      // The detection is observable in the tool list 2.5 writes, which is how `update` still
      // knows which tools are configured after every tool shares one folder.
      expect(await readFile(join(project, '.agents', 'skills', '.openspec-target'), 'utf8')).toBe(
        'antigravity\n'
      )
      expect(await updatedIsIdempotent(version, project, env)).toBe(true)
    }, 120_000)

    it(`installs skills only on every delivery setting on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-update-deprecation-notice`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      // `--scope project` is what makes the project tree observable at all: the default scope is
      // global, so that run's skills land in $HOME and this fixture has nothing local to read.
      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=claude', '--scope', 'project'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      // `delivery: both` is the pre-2.0 default and the setting the 1.17 deprecation notice was
      // conditioned on. On 2.3 it is still accepted, still reported by `config list`, and still
      // produces skills only, so the emission itself is the proof.
      const configured = await runPinnedOpenspec(
        version,
        ['config', 'set', 'delivery', 'both'],
        project,
        env
      )
      expect(configured.exitCode, configured.stdout + '\n' + configured.stderr).toBe(0)
      const listed = await runPinnedOpenspec(version, ['config', 'list', '--json'], project, env)
      expect(listed.exitCode, listed.stdout + '\n' + listed.stderr).toBe(0)
      expect(JSON.parse(listed.stdout)).toMatchObject({ delivery: 'both' })

      const updated = await runPinnedOpenspec(version, ['update'], project, env)
      expect(updated.exitCode, updated.stdout + '\n' + updated.stderr).toBe(0)
      // The 1.x notice is retired: there are no command files left to deprecate.
      expect(updated.stdout).not.toContain('Command files are deprecated')
      // No command tree exists at all, on any scope.
      expect(await pathMissing(join(project, '.claude', 'commands'))).toBe(true)
      // The shared project copy is what a delivery setting now selects nothing about.
      expect(
        (await readdir(join(project, '.agents', 'skills')))
          .filter((name) => !name.startsWith('.'))
          .sort()
      ).toEqual([
        'openspec',
        'openspec-apply-change',
        'openspec-archive-change',
        'openspec-explore',
        'openspec-propose',
        'openspec-sync-specs',
        'openspec-update-change',
      ])
    }, 120_000)
  }
})

async function updatedIsIdempotent(
  version: (typeof PINNED_OPENSPEC_V25_VERSIONS)[number],
  project: string,
  env: NodeJS.ProcessEnv
): Promise<boolean> {
  const after = await runPinnedOpenspec(version, ['update', '--dry-run', '--json'], project, env)
  expect(after.exitCode, after.stdout + '\n' + after.stderr).toBe(0)
  return CliUpdatePlanSchema.parse(JSON.parse(after.stdout)).changes.length === 0
}

async function pathMissing(path: string): Promise<boolean> {
  try {
    await readdir(path)
    return false
  } catch {
    return true
  }
}

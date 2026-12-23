/**
 * Orthogonal intents (created 2026-12-23 Asia/Shanghai):
 * 1. Prove the pinned OpenSpec 2.4.2 executable delivers the Explore skill reference files:
 *    `init --tools claude --scope project` writes `create-change.md` and `project-recovery.md`
 *    beside `SKILL.md`, with `metadata.references: "ca4737a31c3c"`.
 * 2. Prove a removed reference directory is objective update-plan evidence: project scope reports
 *    `add` rows with `tool: "openspec"`, global scope reports `globalSkills` `add`/`clean` rows,
 *    the dry run does not restore files, and a settled update restores them with an empty
 *    follow-up plan.
 * 3. Prove the line's own floor 2.4.0 lacks the reference files and metadata, so this is a
 *    2.4.2-introduced shape rather than a 2.4.0 baseline.
 *
 * Original request (2026-12-23): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 */
import { access, lstat, mkdir, readFile, readlink, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  expectFloorVersion,
  expectPinnedJsonDiscipline,
  expectPinnedVersion,
  parsePinnedJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runFloorOpenspec,
  runPinnedOpenspec,
  type PinnedOpenspecV24Version,
} from './__tests__/official-cli-v24-fixtures.js'
import { CliUpdatePlanSchema } from './cli-contracts/workflow.js'

const PINNED: PinnedOpenspecV24Version = '2.4.2'
const EXPLORE_REFERENCES = [
  'references/create-change.md',
  'references/project-recovery.md',
] as const
const REFERENCE_DIGEST = 'ca4737a31c3c'

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

function normalizePlanPath(value: string): string {
  return value.replaceAll('\\', '/')
}

describe('pinned OpenSpec 2.4.2 Explore skill references fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  it('writes the Explore references on project-scope init and proves missing-reference plan rows', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-242-explore-refs-project')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    await expectPinnedVersion(PINNED, project, env)
    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', project, '--tools', 'claude', '--scope', 'project'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    const skillRoot = join(project, '.agents', 'skills', 'openspec-explore')
    const skillText = await readFile(join(skillRoot, 'SKILL.md'), 'utf8')
    expect(skillText).toContain(`references: "${REFERENCE_DIGEST}"`)
    const createChange = await readFile(join(skillRoot, 'references', 'create-change.md'), 'utf8')
    expect(createChange).toContain('# Create a new change')
    expect(createChange).toContain('openspec instructions create --json')
    expect(createChange).toContain('openspec new change')
    const projectRecovery = await readFile(
      join(skillRoot, 'references', 'project-recovery.md'),
      'utf8'
    )
    expect(projectRecovery).toContain('# When the project check fails')
    expect(projectRecovery).toContain('recovery: agent')
    expect(projectRecovery).toContain('recovery: user')
    // The tool's own skills folder resolves the same skill; POSIX links to the canonical tree,
    // while win32 copies it (upstream `skill-installer.ts` win32 project-scope copy branch).
    const toolSkillPath = join(project, '.claude', 'skills', 'openspec-explore', 'SKILL.md')
    expect(await pathExists(toolSkillPath)).toBe(true)
    const toolSkillRoot = join(project, '.claude', 'skills', 'openspec-explore')
    if (process.platform !== 'win32') {
      expect((await lstat(toolSkillRoot)).isSymbolicLink()).toBe(true)
      expect(await readlink(toolSkillRoot)).toBe(
        join('..', '..', '.agents', 'skills', 'openspec-explore')
      )
    } else {
      expect((await lstat(toolSkillRoot)).isSymbolicLink()).toBe(false)
      expect(await pathExists(toolSkillPath)).toBe(true)
      for (const relative of EXPLORE_REFERENCES) {
        expect(await pathExists(join(toolSkillRoot, relative)), relative).toBe(true)
      }
    }

    const referencesDir = join(skillRoot, 'references')
    await rm(referencesDir, { recursive: true, force: true })
    const planned = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
    expectPinnedJsonDiscipline(planned)
    const plan = parsePinnedJson(planned, (payload) => CliUpdatePlanSchema.parse(payload))
    const exploreRows = plan.changes
      .filter((row) => normalizePlanPath(row.path).includes('openspec-explore/references/'))
      .map((row) => ({
        path: normalizePlanPath(row.path),
        action: row.action,
        tool: row.tool,
      }))
    expect(exploreRows).toEqual([
      {
        path: '.agents/skills/openspec-explore/references/create-change.md',
        action: 'add',
        tool: 'openspec',
      },
      {
        path: '.agents/skills/openspec-explore/references/project-recovery.md',
        action: 'add',
        tool: 'openspec',
      },
    ])
    // Evidence only: a dry run must not restore the deleted reference directory.
    expect(await pathExists(referencesDir)).toBe(false)

    const settled = await runPinnedOpenspec(PINNED, ['update'], project, env)
    expect(settled.exitCode, settled.stdout + '\n' + settled.stderr).toBe(0)
    for (const relative of EXPLORE_REFERENCES) {
      expect(await pathExists(join(skillRoot, relative)), relative).toBe(true)
    }
    const after = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(after.exitCode, after.stdout + '\n' + after.stderr).toBe(0)
    const emptyPlan = parsePinnedJson(after, (payload) => CliUpdatePlanSchema.parse(payload))
    expect(emptyPlan.changes).toEqual([])
  }, 120_000)

  it('writes the global Explore references and reports globalSkills add rows after removal', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-242-explore-refs-global')
    const project = join(fixtureRoot, 'project')
    const home = join(fixtureRoot, 'home')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    await expectPinnedVersion(PINNED, project, env)
    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', project, '--tools', 'claude'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    const globalSkillRoot = join(home, '.agents', 'skills', 'openspec-explore')
    const globalSkillText = await readFile(join(globalSkillRoot, 'SKILL.md'), 'utf8')
    expect(globalSkillText).toContain(`references: "${REFERENCE_DIGEST}"`)
    const globalCreateChange = await readFile(
      join(globalSkillRoot, 'references', 'create-change.md'),
      'utf8'
    )
    expect(globalCreateChange).toContain('# Create a new change')
    const globalProjectRecovery = await readFile(
      join(globalSkillRoot, 'references', 'project-recovery.md'),
      'utf8'
    )
    expect(globalProjectRecovery).toContain('# When the project check fails')
    for (const relative of EXPLORE_REFERENCES) {
      expect(await pathExists(join(globalSkillRoot, relative)), relative).toBe(true)
    }

    const referencesDir = join(globalSkillRoot, 'references')
    await rm(referencesDir, { recursive: true, force: true })
    const planned = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
    expectPinnedJsonDiscipline(planned)
    const plan = parsePinnedJson(planned, (payload) => CliUpdatePlanSchema.parse(payload))
    expect(
      plan.changes.filter((row) => normalizePlanPath(row.path).includes('references'))
    ).toEqual([])
    expect(plan.globalSkills?.write).toBe('definite')
    const globalRows = (plan.globalSkills?.changes ?? [])
      .map((row) => ({
        path: normalizePlanPath(row.path),
        action: row.action,
        edit: row.edit,
      }))
      .filter((row) => row.path.includes('openspec-explore/references/'))
    expect(globalRows).toEqual([
      {
        path: '~/.agents/skills/openspec-explore/references/create-change.md',
        action: 'add',
        edit: 'clean',
      },
      {
        path: '~/.agents/skills/openspec-explore/references/project-recovery.md',
        action: 'add',
        edit: 'clean',
      },
    ])
    expect(await pathExists(referencesDir)).toBe(false)

    const settled = await runPinnedOpenspec(PINNED, ['update'], project, env)
    expect(settled.exitCode, settled.stdout + '\n' + settled.stderr).toBe(0)
    for (const relative of EXPLORE_REFERENCES) {
      expect(await pathExists(join(globalSkillRoot, relative)), relative).toBe(true)
    }
    const after = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(after.exitCode, after.stdout + '\n' + after.stderr).toBe(0)
    const emptyPlan = parsePinnedJson(after, (payload) => CliUpdatePlanSchema.parse(payload))
    expect(emptyPlan.changes).toEqual([])
    expect(emptyPlan.globalSkills).toBeUndefined()
  }, 120_000)

  it('lacks the Explore references on the 2.4.0 floor executable', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-240-explore-refs-floor')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    await expectFloorVersion(project, env)
    const initialized = await runFloorOpenspec(
      ['init', project, '--tools', 'claude', '--scope', 'project'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    const skillRoot = join(project, '.agents', 'skills', 'openspec-explore')
    expect(await pathExists(join(skillRoot, 'references'))).toBe(false)
    const skillText = await readFile(join(skillRoot, 'SKILL.md'), 'utf8')
    expect(skillText).not.toMatch(/^\s*references:/m)
  }, 120_000)
})

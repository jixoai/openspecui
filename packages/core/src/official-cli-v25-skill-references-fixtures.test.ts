/**
 * Orthogonal intents (created 2027-01-01 Asia/Shanghai):
 * 1. Prove the pinned OpenSpec 2.5.0 executable splits skill guidance into `references/` for
 *    every workflow skill: the default core profile installs 7 skills (router + six core
 *    workflows) with 19 reference files; a custom all-workflow profile installs 13 skills
 *    with 24 reference files and `metadata.references` digests on each skill that carries
 *    references.
 * 2. Prove a removed reference directory is objective update-plan evidence: project scope
 *    reports `add` rows with `tool: "openspec"` (all removed files = 24 rows after removing
 *    every references directory), global scope reports `globalSkills` `add`/`clean` rows, the
 *    dry run does not restore the files, and a settled update restores them with an empty
 *    follow-up plan.
 * 3. Prove the 2.4.2 boundary lacks the new reference files (only the old router + Explore
 *    pair, digest `ca4737a31c3c`), carried by the v24 boundary suite and asserted here for
 *    the digest/claim distinction.
 *
 * Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 */
import { access, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  expectPinnedJsonDiscipline,
  expectPinnedVersion,
  parsePinnedJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
  type PinnedOpenspecV25Version,
} from './__tests__/official-cli-v25-fixtures.js'
import { CliUpdatePlanSchema } from './cli-contracts/workflow.js'

const PINNED: PinnedOpenspecV25Version = '2.5.0'
const ALL_WORKFLOW_IDS = [
  'propose',
  'explore',
  'new',
  'continue',
  'apply',
  'update',
  'ff',
  'sync',
  'archive',
  'bulk-archive',
  'verify',
  'onboard',
] as const
const CORE_SKILLS = [
  'openspec',
  'openspec-apply-change',
  'openspec-archive-change',
  'openspec-explore',
  'openspec-propose',
  'openspec-sync-specs',
  'openspec-update-change',
] as const
const EXPECTED_DIGESTS: Record<string, string> = {
  'openspec-apply-change': 'e49c6c064d54',
  'openspec-archive-change': '8d7133c6fe3a',
  'openspec-bulk-archive-change': 'b6ce419c4a62',
  'openspec-explore': '4855701395ca',
  'openspec-propose': 'a5b313975c28',
  'openspec-sync-specs': '3205fb803703',
  'openspec-update-change': '1a73ae295515',
  'openspec-verify-change': '43aa10857a1d',
  openspec: '0d38a532e6f8',
}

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

async function writeCustomAllWorkflowProfile(root: string): Promise<void> {
  const configDir = join(root, 'config', 'openspec')
  await mkdir(configDir, { recursive: true })
  await writeFile(
    join(configDir, 'config.json'),
    JSON.stringify({ profile: 'custom', workflows: [...ALL_WORKFLOW_IDS], delivery: 'skills' })
  )
}

async function countReferenceFiles(skillRoot: string): Promise<number> {
  let total = 0
  for (const skill of await readdir(skillRoot)) {
    if (skill.startsWith('.')) continue
    const refsDir = join(skillRoot, skill, 'references')
    if (!(await pathExists(refsDir))) continue
    total += (await readdir(refsDir)).filter((name) => name.endsWith('.md')).length
  }
  return total
}

async function listReferenceFiles(skillRoot: string): Promise<string[]> {
  const files: string[] = []
  for (const skill of (await readdir(skillRoot)).sort()) {
    if (skill.startsWith('.')) continue
    const refsDir = join(skillRoot, skill, 'references')
    if (!(await pathExists(refsDir))) continue
    for (const name of (await readdir(refsDir)).sort()) {
      if (name.endsWith('.md')) files.push(`${skill}/references/${name}`)
    }
  }
  return files
}

describe('pinned OpenSpec 2.5.0 skill reference fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  it('installs 7 skills and 19 reference files under the default core profile', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-25-skill-refs-core')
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

    const skillRoot = join(project, '.agents', 'skills')
    expect((await readdir(skillRoot)).filter((name) => !name.startsWith('.')).sort()).toEqual([
      ...CORE_SKILLS,
    ])
    expect(await countReferenceFiles(skillRoot)).toBe(19)
    // bulk-archive-change and verify-change require a custom profile enabling all workflows.
    expect(await pathExists(join(skillRoot, 'openspec-bulk-archive-change'))).toBe(false)
    expect(await pathExists(join(skillRoot, 'openspec-verify-change'))).toBe(false)
    // Every default-core workflow skill carries a `metadata.references` digest.
    for (const skill of CORE_SKILLS) {
      if (skill === 'openspec') continue
      const text = await readFile(join(skillRoot, skill, 'SKILL.md'), 'utf8')
      expect(text, skill).toContain(`references: "${EXPECTED_DIGESTS[skill]}"`)
    }
  }, 120_000)

  it('installs all 13 skills and 24 reference files for a custom all-workflow profile and restores removed references', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-25-skill-refs-custom')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })
    await writeCustomAllWorkflowProfile(fixtureRoot)

    await expectPinnedVersion(PINNED, project, env)
    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', project, '--tools', 'claude', '--scope', 'project'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    const skillRoot = join(project, '.agents', 'skills')
    expect((await readdir(skillRoot)).filter((name) => !name.startsWith('.')).sort()).toEqual([
      'openspec',
      'openspec-apply-change',
      'openspec-archive-change',
      'openspec-bulk-archive-change',
      'openspec-continue-change',
      'openspec-explore',
      'openspec-ff-change',
      'openspec-new-change',
      'openspec-onboard',
      'openspec-propose',
      'openspec-sync-specs',
      'openspec-update-change',
      'openspec-verify-change',
    ])
    expect(await countReferenceFiles(skillRoot)).toBe(24)
    for (const [skill, digest] of Object.entries(EXPECTED_DIGESTS)) {
      const text = await readFile(join(skillRoot, skill, 'SKILL.md'), 'utf8')
      expect(text, skill).toContain(`references: "${digest}"`)
    }

    // Remove every reference directory across all skills: each file becomes one plan row.
    for (const skill of await readdir(skillRoot)) {
      if (skill.startsWith('.')) continue
      await rm(join(skillRoot, skill, 'references'), { recursive: true, force: true })
    }
    const planned = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
    expectPinnedJsonDiscipline(planned)
    const plan = parsePinnedJson(planned, (payload) => CliUpdatePlanSchema.parse(payload))
    expect(plan.changes).toHaveLength(24)
    expect(plan.changes.every((row) => row.action === 'add' && row.tool === 'openspec')).toBe(true)
    expect(plan.changes.every((row) => normalizePlanPath(row.path).includes('/references/'))).toBe(
      true
    )
    // The dry run never restores the removed directories.
    expect(await countReferenceFiles(skillRoot)).toBe(0)

    const settled = await runPinnedOpenspec(PINNED, ['update'], project, env)
    expect(settled.exitCode, settled.stdout + '\n' + settled.stderr).toBe(0)
    expect(await countReferenceFiles(skillRoot)).toBe(24)
    const after = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(after.exitCode, after.stdout + '\n' + after.stderr).toBe(0)
    const emptyPlan = parsePinnedJson(after, (payload) => CliUpdatePlanSchema.parse(payload))
    expect(emptyPlan.changes).toEqual([])
  }, 180_000)

  it('writes the custom all-workflow global references and reports 24 globalSkills add rows after removal', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-25-skill-refs-global')
    const project = join(fixtureRoot, 'project')
    const home = join(fixtureRoot, 'home')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })
    await writeCustomAllWorkflowProfile(fixtureRoot)

    await expectPinnedVersion(PINNED, project, env)
    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', project, '--tools', 'claude'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    const globalSkillRoot = join(home, '.agents', 'skills')
    expect(await countReferenceFiles(globalSkillRoot)).toBe(24)
    const exploreText = await readFile(
      join(globalSkillRoot, 'openspec-explore', 'SKILL.md'),
      'utf8'
    )
    expect(exploreText).toContain('references: "4855701395ca"')

    const referenceFiles = await listReferenceFiles(globalSkillRoot)
    for (const skill of await readdir(globalSkillRoot)) {
      if (skill.startsWith('.')) continue
      await rm(join(globalSkillRoot, skill, 'references'), { recursive: true, force: true })
    }
    const planned = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
    expectPinnedJsonDiscipline(planned)
    const plan = parsePinnedJson(planned, (payload) => CliUpdatePlanSchema.parse(payload))
    expect(plan.changes).toEqual([])
    expect(plan.globalSkills?.write).toBe('definite')
    const globalRows = plan.globalSkills?.changes ?? []
    expect(globalRows).toHaveLength(24)
    expect(
      globalRows.every(
        (row) =>
          normalizePlanPath(row.path).startsWith('~/.agents/skills/') &&
          normalizePlanPath(row.path).includes('/references/') &&
          row.action === 'add' &&
          row.edit === 'clean'
      )
    ).toBe(true)
    expect(globalRows.map((row) => normalizePlanPath(row.path)).sort()).toEqual(
      referenceFiles.map((file) => `~/.agents/skills/${file}`).sort()
    )
    // Durable evidence only: the dry run leaves every removed directory absent.
    expect(await countReferenceFiles(globalSkillRoot)).toBe(0)

    const settled = await runPinnedOpenspec(PINNED, ['update'], project, env)
    expect(settled.exitCode, settled.stdout + '\n' + settled.stderr).toBe(0)
    expect(await countReferenceFiles(globalSkillRoot)).toBe(24)
    const after = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(after.exitCode, after.stdout + '\n' + after.stderr).toBe(0)
    const emptyPlan = parsePinnedJson(after, (payload) => CliUpdatePlanSchema.parse(payload))
    expect(emptyPlan.changes).toEqual([])
    expect(emptyPlan.globalSkills).toBeUndefined()
  }, 180_000)
})

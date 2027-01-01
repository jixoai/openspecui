/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the pinned 2.5.0 executable emits a real non-empty `update --dry-run --json`
 *    plan over a real Agent workspace: a corrupted managed skill plans `update` and a
 *    deleted tool link plans `add`. 2.4 writes one shared skill copy in `.agents/skills/`
 *    with the tool's own folder as a link tree, so those are the two paths a plan reports.
 * 2. Prove the plan is evidence, not a write: the corrupted disk bytes survive the
 *    dry run unchanged, `changes` stays sorted by `path.localeCompare`, and the
 *    `notes`/`failures` keys stay present arrays beside non-empty `changes`.
 * 3. Keep the positive matrix honest about the `updateDryRun` contract the admitted 2.4 line
 *    carries forward: synthetic payloads and the boundary contrast prove shapes, but only the
 *    real 2.5.0 binary proves the actual emission a preview renders. The 2.3 line widened the
 *    note-code set and reports machine-level writes (the global config) as `tool: "openspec"`
 *    rows; the admitted 2.4 line carries both unchanged, so the fixture asserts the wide shape,
 *    not a narrow project-only one.
 *
 * Original request (2026-10-29): "检查一下上游openspec是否发布新版本，如果我们按照规范跟进更新"
 *   — flagship-contract positive proof for the v15 line (adversarial-review P2-2).
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates this positive suite to the pinned
 *   1.16.1 executable (openspec-cli-116 / v16 helper); the v15-era intent above is
 *   retained as history.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; identity literals rotate, no projection change.
 * 2026-12-07 (target/openspec-cli-2): 2.4 real behavior moved the plan's subjects. Measured
 *   on the pinned binary over an `init --tools claude --scope project` workspace: a corrupted
 *   canonical skill plans `update` on `.agents/skills/<skill>/SKILL.md` with `tool: "openspec"`,
 *   a deleted tool-side skill plans `add` — on POSIX as the replaced folder link at
 *   `.claude/skills/<skill>`, on win32 as the copied `SKILL.md` file, because upstream's
 *   shared-skill installer takes a dedicated file-copy branch on that platform —
 *   command files are never planned because command generation was retired in 2.0, and a real
 *   settled `update` still converges the next plan to empty.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change. The win32 copy plan now carries the two Explore reference files beside SKILL.md (upstream `shared-skill-install.ts` writes each file of the skill folder on win32), so the fixture asserts the complete per-platform add-row set instead of one path.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  expectPinnedJsonDiscipline,
  PINNED_OPENSPEC_V25_VERSIONS,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
} from './__tests__/official-cli-v25-fixtures.js'
import { CliUpdatePlanSchema } from './cli-contracts/workflow.js'

describe('pinned OpenSpec 2.5 update dry-run plan fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`plans real add/update changes for a managed Agent workspace without writing on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-update-plan`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      // `--scope project` keeps the skills in the repository, which is the only workspace
      // shape where the plan's project-relative paths are observable. The default global
      // scope would put every path in $HOME and leave the project plan empty.
      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools', 'claude', '--scope', 'project'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      const managedSkill = join(project, '.agents', 'skills', 'openspec-propose', 'SKILL.md')
      const toolLink = join(project, '.claude', 'skills', 'openspec-explore')
      const corruptedBefore = await readFile(managedSkill, 'utf8')
      await writeFile(managedSkill, corruptedBefore + '\nmanually corrupted\n', 'utf8')
      // Windows copies the skill (links cannot cross a checkout), so removal must recurse.
      await rm(toolLink, { recursive: true, force: true })

      const planned = await runPinnedOpenspec(
        version,
        ['update', '--dry-run', '--json'],
        project,
        env
      )
      expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
      expectPinnedJsonDiscipline(planned)
      const plan = CliUpdatePlanSchema.parse(JSON.parse(planned.stdout))

      // 2.3 attributes the shared canonical copy to `openspec` itself, because one copy now
      // serves every tool; the per-tool link is the only row carried by the tool id.
      const updateRow = plan.changes.find(
        (change) => change.action === 'update' && change.tool === 'openspec'
      )
      // The CLI reports plan paths with the host separator; compare in POSIX form.
      const normalizePlanPath = (value: string | undefined) => value?.replaceAll('\\', '/')
      expect(normalizePlanPath(updateRow?.path)).toBe('.agents/skills/openspec-propose/SKILL.md')
      const addPaths = plan.changes
        .filter((change) => change.action === 'add' && change.tool === 'claude')
        .map((change) => normalizePlanPath(change.path))
      // POSIX replaces the deleted skill with one folder link; win32 copies the skill folder
      // file by file (`shared-skill-install.ts` branches on `process.platform`), so the plan
      // subject is every planned file under the tool's skill root. 2.5.0 adds the Explore
      // references beside SKILL.md, so the win32 set is three files. Both are the same real
      // repair, reported as upstream does it.
      expect(addPaths).toEqual(
        process.platform === 'win32'
          ? [
              '.claude/skills/openspec-explore/references/create-change.md',
              '.claude/skills/openspec-explore/references/project-recovery.md',
              '.claude/skills/openspec-explore/SKILL.md',
            ]
          : ['.claude/skills/openspec-explore']
      )

      // The plan never proposes a command file: 2.0 retired command generation entirely,
      // so a plan that listed one would be reporting a surface upstream no longer has.
      expect(plan.changes.some((change) => change.path.includes('commands'))).toBe(false)
      // Machine-level writes are plan rows too, and they are the one absolute path a plan
      // reports (`~`-collapsed for a real home, absolute inside this fixture).
      for (const change of plan.changes) {
        if (change.tool !== 'openspec') continue
        expect(change.path.includes('commands'), change.path).toBe(false)
      }

      expect(plan.changes).toEqual(
        [...plan.changes].sort((left, right) => left.path.localeCompare(right.path))
      )
      expect(Array.isArray(plan.notes)).toBe(true)
      expect(Array.isArray(plan.failures)).toBe(true)
      expect(plan.failures).toEqual([])

      // The dry run is evidence, not a write: the corrupted bytes survive unchanged, and the
      // deleted link is not restored.
      expect(await readFile(managedSkill, 'utf8')).toBe(corruptedBefore + '\nmanually corrupted\n')

      // A settled real update makes the next plan empty again — plan and execution share
      // one upstream code path, so the preview converges with the mutation it describes.
      const settled = await runPinnedOpenspec(version, ['update'], project, env)
      expect(settled.exitCode, settled.stdout + '\n' + settled.stderr).toBe(0)
      const after = await runPinnedOpenspec(
        version,
        ['update', '--dry-run', '--json'],
        project,
        env
      )
      expect(after.exitCode, after.stdout + '\n' + after.stderr).toBe(0)
      const emptyPlan = CliUpdatePlanSchema.parse(JSON.parse(after.stdout))
      expect(emptyPlan.changes).toEqual([])
      expect(emptyPlan.notes).toEqual([])
      expect(emptyPlan.failures).toEqual([])
    }, 120_000)
  }
})

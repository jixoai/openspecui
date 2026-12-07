/**
 * Orthogonal intents (created 2026-12-07 Asia/Shanghai):
 * 1. Prove a shared-global tool's delivery is its own `skills/` tree, not the canonical
 *    `~/.agents/skills` copy: a broken link tree must read as 0/2, never 2/2.
 * 2. Prove a universal `.agents` tool reads the canonical tree directly, so the same
 *    on-disk state answers a different, correct result for it.
 * 3. Prove the project scope still reads the project tree.
 * 4. Prove plain copies satisfy delivery, because 2.3 falls back to copying where links
 *    cannot be made — the projection must not insist on a symlink.
 *
 * Each scene builds its own HOME: the reactive reader caches a missing directory, and this
 * fixture reads disk state per scene rather than one path across two states.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 * 2026-12-07 (target/openspec-cli-2): CP3 link-tree fixture.
 */
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanupTempDir, waitForWatcherSettlement } from './__tests__/test-utils.js'
import { ReactiveContext, ReactiveObservationEnvironment } from './reactive-fs/index.js'
import type { ToolConfig } from './tool-config.js'
import { getDetectedProjectTools } from './tool-config.js'
import { createToolInitStateProjection, getToolInitStates } from './tool-init-state.js'

const CLAUDE: ToolConfig = {
  name: 'Claude Code',
  value: 'claude',
  available: true,
  skillsDir: '.claude',
  capability: 'skills-invocable',
  command: null,
}

/** Universal: the installer writes the shared tree and this tool has no folder of its own. */
const SHARED_AGENTS: ToolConfig = {
  name: 'Shared .agents skills',
  value: 'agents',
  available: true,
  skillsDir: '.agents',
  capability: 'skills-invocable',
  command: null,
}

/** A tool the installer cannot deliver globally at all (measured on the pinned catalog). */
const PROJECT_ONLY_EVE: ToolConfig = {
  name: 'Eve',
  value: 'eve',
  available: true,
  skillsDir: 'agent',
  capability: 'skills-invocable',
  command: null,
}

/** The two workflows this fixture commissions, so the counts stay readable. */
const WORKFLOWS = ['apply', 'explore'] as const

const roots: string[] = []
const previousHome = process.env.HOME
const previousUserProfile = process.env.USERPROFILE
const previousSettlementIntervalMs = process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS

afterEach(async () => {
  if (previousHome === undefined) delete process.env.HOME
  else process.env.HOME = previousHome
  if (previousUserProfile === undefined) delete process.env.USERPROFILE
  else process.env.USERPROFILE = previousUserProfile
  if (previousSettlementIntervalMs === undefined)
    delete process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS
  else process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS = previousSettlementIntervalMs
  for (const root of roots.splice(0)) await cleanupTempDir(root)
})

interface Scene {
  home: string
  projectDir: string
}

async function scene(name: string): Promise<Scene> {
  const root = await mkdtemp(join(tmpdir(), `osui-linktree-${name}-`))
  roots.push(root)
  const home = join(root, 'home')
  const projectDir = join(root, 'project')
  await mkdir(home, { recursive: true })
  await mkdir(join(projectDir, 'openspec'), { recursive: true })
  process.env.HOME = home
  delete process.env.USERPROFILE
  return { home, projectDir }
}

async function writeSkill(base: string, skillDir: string) {
  const dir = join(base, skillDir)
  await mkdir(dir, { recursive: true })
  // 2.3.0 writes no `generatedBy` frontmatter (measured on the pinned binary); provenance
  // lives in the installer lock, so this fixture models the skill file exactly as upstream does.
  await writeFile(join(dir, 'SKILL.md'), `---\nname: ${skillDir}\n---\n# ${skillDir}\n`)
}

/** The lock the 2.x skills installer writes beside the shared tree. */
async function writeSkillsLock(home: string, version: string, skillDirs: readonly string[]) {
  const skills = Object.fromEntries(
    skillDirs.map((name) => [
      name,
      {
        source: 'Fission-AI/OpenSpec',
        sourceType: 'github',
        sourceUrl: 'https://github.com/Fission-AI/OpenSpec.git',
        ref: `v${version}`,
        skillPath: `skills/${name}/SKILL.md`,
        skillFolderHash: '0'.repeat(40),
        installedAt: '2026-12-07T00:00:00.000Z',
        updatedAt: '2026-12-07T00:00:00.000Z',
      },
    ])
  )
  await writeFile(
    join(home, '.agents', '.skill-lock.json'),
    JSON.stringify({ version: 3, skills, dismissed: {} }, null, 2)
  )
}

async function project(
  projectDir: string,
  registry: readonly ToolConfig[],
  projectKeepsOwnSkills?: boolean
) {
  const states = await getToolInitStates(projectDir, {
    delivery: 'skills',
    workflows: [...WORKFLOWS],
    ...(projectKeepsOwnSkills === undefined ? {} : { projectKeepsOwnSkills }),
    registry,
  })
  return new Map(states.map((state) => [state.toolId, state]))
}

describe('OpenSpec 2.3 skills delivery root', () => {
  it('counts a tool folder tool by its own skills tree, not the canonical copy', async () => {
    const { home, projectDir } = await scene('canonical-only')
    // Complete canonical copy; the tool's own tree does not exist.
    await writeSkill(join(home, '.agents', 'skills'), 'openspec-apply-change')
    await writeSkill(join(home, '.agents', 'skills'), 'openspec-explore')
    await writeSkillsLock(home, '2.3.0', ['openspec-apply-change', 'openspec-explore'])

    const states = await project(projectDir, [CLAUDE, SHARED_AGENTS])
    const claude = states.get('claude')
    expect(claude?.skillsScope).toEqual({
      kind: 'dedicated-global',
      skillsRoot: join(home, '.claude', 'skills'),
    })
    expect(claude?.expectedSkillCount).toBe(2)
    expect(claude?.presentExpectedSkillCount).toBe(0)
    expect([...(claude?.missingSkillWorkflows ?? [])].sort()).toEqual(['apply', 'explore'])
    // No delivery means no generator provenance to claim, whatever the canonical copy says.
    expect(claude?.generatedByVersion).toBeNull()

    // A universal tool reads the canonical tree directly, so the same disk state is complete.
    const agents = states.get('agents')
    expect(agents?.skillsScope).toEqual({
      kind: 'shared-global',
      skillsRoot: join(home, '.agents', 'skills'),
    })
    expect(agents?.presentExpectedSkillCount).toBe(2)
    expect(agents?.missingSkillWorkflows).toEqual([])
    // The lock is the provenance for a shared-global delivery.
    expect(agents?.generatedByVersion).toBe('2.3.0')
  })

  it('accepts a copied (non-symlink) tool tree as delivery', async () => {
    const { home, projectDir } = await scene('copied')
    await writeSkill(join(home, '.agents', 'skills'), 'openspec-apply-change')
    await writeSkill(join(home, '.agents', 'skills'), 'openspec-explore')
    await writeSkillsLock(home, '2.3.0', ['openspec-apply-change', 'openspec-explore'])
    // Real directories rather than links: the documented fallback when linking fails.
    await writeSkill(join(home, '.claude', 'skills'), 'openspec-apply-change')
    await writeSkill(join(home, '.claude', 'skills'), 'openspec-explore')

    const claude = (await project(projectDir, [CLAUDE])).get('claude')
    expect(claude?.presentExpectedSkillCount).toBe(2)
    expect(claude?.missingSkillWorkflows).toEqual([])
    expect(claude?.generatedByVersion).toBe('2.3.0')
  })

  it('keeps reading the project tree when the project opts out of the shared copy', async () => {
    const { projectDir } = await scene('project-scope')
    await writeSkill(join(projectDir, '.claude', 'skills'), 'openspec-apply-change')

    const claude = (await project(projectDir, [CLAUDE], true)).get('claude')
    expect(claude?.skillsScope).toEqual({ kind: 'project', skillsDir: '.claude' })
    expect(claude?.presentExpectedSkillCount).toBe(1)
    expect([...(claude?.missingSkillWorkflows ?? [])].sort()).toEqual(['explore'])
  })

  it('reads project scope from the installed marker, not only from config', async () => {
    const { projectDir } = await scene('marker')
    await writeSkill(join(projectDir, '.agents', 'skills'), 'openspec-apply-change')
    await writeSkill(join(projectDir, '.agents', 'skills'), 'openspec-explore')
    // Upstream writes this marker for a project-scope install; `init` also chooses that scope by
    // itself when a selected tool cannot be delivered globally, so config alone cannot answer.
    await writeFile(join(projectDir, '.agents', 'skills', '.openspec-target'), 'agents\n')

    const agents = (await project(projectDir, [SHARED_AGENTS])).get('agents')
    expect(agents?.skillsScope).toEqual({ kind: 'project', skillsDir: '.agents' })
    expect(agents?.presentExpectedSkillCount).toBe(2)
  })

  it('keeps watching the shared global tree so a later install converges', async () => {
    const { home, projectDir } = await scene('retained')
    // This scene depends on the pooled settlement net, whose production cadence is 20 s plus up
    // to 5 s of jitter — longer than the convergence budget. The seam is read when the interval
    // starts, so shorten it before the first lease instead of waiting on production timing.
    process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS = '1000'
    const environment = new ReactiveObservationEnvironment()
    const releaseProject = await environment.acquireRoot(projectDir)
    const releaseHome = await environment.acquireRoot(home)
    const context = new ReactiveContext()
    const controller = new AbortController()
    const emissions: number[] = []
    const iterator = context
      .stream(
        createToolInitStateProjection(projectDir, {
          delivery: 'skills',
          workflows: ['apply'],
          registry: [SHARED_AGENTS],
        }),
        controller.signal
      )
      [Symbol.asyncIterator]()

    try {
      const first = await iterator.next()
      expect(first.done).toBe(false)
      emissions.push(first.value?.[0]?.presentExpectedSkillCount ?? -1)

      // Nothing was observed under `~/.agents` beyond a negative read; the retained projection
      // must still learn about a skill installed afterwards.
      await waitForWatcherSettlement()
      await writeSkill(join(home, '.agents', 'skills'), 'openspec-apply-change')

      const deadline = Date.now() + 15_000
      let converged = false
      while (!converged && Date.now() < deadline) {
        const raced = await Promise.race([
          iterator.next(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 3_000)),
        ])
        if (raced === null) continue
        if (raced.done) break
        const present = raced.value?.[0]?.presentExpectedSkillCount ?? -1
        emissions.push(present)
        converged = present === 1
      }
      expect(emissions[0]).toBe(0)
      expect(converged).toBe(true)
    } finally {
      controller.abort()
      await iterator.return?.(undefined)
      releaseProject()
      releaseHome()
      await environment.dispose()
      delete process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS
    }
  }, 30_000)

  it('detects a dedicated global install at its real root', async () => {
    const { home, projectDir } = await scene('detect')
    // AiderDesk's installer root already ends in `skills`; a parent-convention helper that
    // appends another one looks at `~/.aider-desk/skills/skills` and detects nothing.
    await writeSkill(join(home, '.aider-desk', 'skills'), 'openspec-apply-change')

    const detected = await getDetectedProjectTools(projectDir)
    expect(detected.map((tool) => tool.value)).toContain('aider-desk')
  })

  it('treats a tool the installer cannot deliver globally as project-only', async () => {
    const { projectDir } = await scene('project-only')
    // Measured: `init --tools=eve` writes the project, never `$HOME/agent/skills`.
    await writeSkill(join(projectDir, '.agents', 'skills'), 'openspec-apply-change')
    await writeSkill(join(projectDir, '.agents', 'skills'), 'openspec-explore')
    await writeSkill(join(projectDir, 'agent', 'skills'), 'openspec-apply-change')
    await writeSkill(join(projectDir, 'agent', 'skills'), 'openspec-explore')

    const eve = (await project(projectDir, [PROJECT_ONLY_EVE])).get('eve')
    expect(eve?.skillsScope).toEqual({ kind: 'project', skillsDir: 'agent' })
    expect(eve?.presentExpectedSkillCount).toBe(2)
    expect(eve?.missingSkillWorkflows).toEqual([])
  })
})

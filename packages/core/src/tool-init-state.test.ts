/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Preserve Tool initialization projection semantics across the 2.5 physical delivery model.
 * 2. Bound Tool artifact observation fanout at directory-inventory scale across recomputes and
 *    across OPSX workflow counts: exactly one pooled settlement cadence, one liveness probe per
 *    armed watcher, the shared missing-path fallback, and no tier that scales with workflows.
 * 3. Project OpenSpec 2.5 generated-version provenance from the installer's `.skill-lock.json`,
 *    because 2.0 stopped stamping `generatedBy` into SKILL.md, and judge currency series-aware:
 *    only the admitted stable 2.5.x line is current; the whole 1.x history, earlier 2.x minors,
 *    and unparseable provenance are stale.
 * 4. Prove the retired `delivery` policy is inert: every admitted tool now gets skills, and no
 *    tool gets command files, so `skills` / `commands` / `both` project the same expected surface.
 * 5. Project OpenSpec 2.5 migration, cleanup, legacy-command, and retired-tool states from
 *    physical evidence, keeping pre-2.0 command files as removable legacy evidence only.
 * 6. Pin the rotated Kilo Code entry's runtime cleanup boundary: the legacy
 *    `.kilocode/workflows/opsx-*` generation is ambiguity-skipped as a pattern and retired
 *    per workflow artifact, the `openspec-*` wildcard enumerates matches as evidence
 *    (documented divergence from upstream's exact allowlist, including user files), and the
 *    live `.kilo/command/` folder never appears in any cleanup result.
 *
 * Original request (2026-07-25): "格式问题？md文件有什么格式问题，直接快速处理掉，然后继续工作"
 * Repeated fixed point (2026-07-26): clean CI runs 30163937799 and 30165778790 missed the same Launch update creation emission.
 * Repeated fixed point (2026-07-28): PR Quality run 30296656775 missed Launch Codex skill creation below an initially absent tool root.
 * Review correction (2026-08-02): Agent delivery fixtures remain in an explicit checked TypeScript lane.
 *
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-09-26): Slice 3 of the 1.13.2 patch rotation — characterize the
 *    runtime cleanup boundary of Kilo's rotated command path at the public projection entry.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 *    — Slice 3 rotates generated-by currency to the admitted 1.14.x line.
 * Original request (2026-10-25): "开工" — Slice 2 rotates the currency line and every
 * sample generator stamp to 1.16.x; 1.15.x joins the below-admitted stale set.
 * Review correction (2026-11-05, fix-reactive-fs-settlement S4/CP5/BLK-2): the empty-installation
 * fanout assertion installs the interval spy before the first lease and pins the delay multiset —
 * exactly one pooled settlement cadence, everything else a per-watcher liveness probe, zero
 * per-path polls — instead of depending on the root-before-spy ordering coincidence.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): the v17 admission line rotates the generated-by currency
 *   line and every positive sample generator stamp to 1.17.0; 1.16.x joins the below-admitted
 *   stale set.
 * 2026-12-07 (update-openspec-cli-2): the 2.3 admission line rotates the currency line to stable
 *   2.4.x and rewrites the expected surface for the 2.0 delivery model: zero expected command
 *   artifacts, pre-2.0 command files demoted to removable legacy evidence, origin moved from the
 *   `delivery` policy to the project's `skillsScope: project` choice, and generator provenance
 *   read from the installer lock instead of SKILL.md frontmatter.
 * 2026-12-07 (update-openspec-cli-2): the retired pinned-1.12 command-content fixtures leave this
 *   suite — 2.3 never commissions a command catalog (see `agent-command-content.test.ts`, which
 *   keeps its own historical runners).
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): the currency line rotates to stable 2.5.x; positive stamps
 *   move to 2.5.0/v2.5.x, the retired 2.4 line joins the below-admitted stale set, and the cleanup
 *   fallback label follows the 2.5 line. Goose/zencoder shared-delivery scope is recorded here too.
 */
import { mkdir, writeFile } from 'fs/promises'
import { dirname, join, resolve, sep } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanupTempDir, createTempDir } from './__tests__/test-utils.js'
import { AGENT_DELIVERY_REGISTRY, selectAgentDeliveryRegistry } from './agent-delivery-registry.js'
import {
  clearCache,
  getCacheSize,
  getSettlementDiagnostics,
  ReactiveContext,
  ReactiveObservationEnvironment,
  settleReactivePathMutation,
} from './reactive-fs/index.js'
import { closeAllWatchers, getActiveWatcherCount } from './reactive-fs/watcher-pool.js'
import {
  createToolInitStateProjection,
  getToolInitStates,
  PINNED_AGENT_GENERATOR_VERSION,
  resolveGlobalSkillsInventoryDir,
  resolveSharedGlobalSkillsDir,
  resolveToolSkillsScope,
  type ToolInitState,
} from './tool-init-state.js'

/** Admitted inventory size carried by every projection in this suite. */
const ADMITTED_ENTRY_COUNT = 87

/**
 * Physical registration ceiling for one projection.
 *
 * Each tool can contribute at most one skills root plus one command-artifact directory, and the
 * projection-level roots add a constant handful. Twice the inventory size is therefore a real
 * ceiling rather than a padded constant: a per-path poll or a per-workflow fan-out breaches it.
 */
const REGISTRATION_CEILING_PER_TOOL = 2

/** `missingPathPoll` fallback cadence (production `MISSING_PATH_POLL_MS`). */
const MISSING_PATH_POLL_MS = 1000
/** Per-watcher liveness probe cadence (production `PATH_LIVENESS_INTERVAL_MS`). */
const PATH_LIVENESS_INTERVAL_MS = 3000

async function writeArtifact(filePath: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  await writeFile(filePath, '# test\n', 'utf8')
}

/**
 * Write the installer lock the 2.x `skills` package records beside the shared global skills.
 *
 * 2.0 stopped stamping `generatedBy` into SKILL.md; the release ref `v2.5.0` in this lock is the
 * only provenance a real install carries, and it is shared state for the whole `~/.agents/skills`
 * install rather than a per-tool fact.
 */
async function writeSkillsLock(
  homeDir: string,
  ref: string,
  skillName = 'openspec-explore'
): Promise<void> {
  const lockPath = join(homeDir, '.agents', '.skill-lock.json')
  await mkdir(dirname(lockPath), { recursive: true })
  await writeFile(
    lockPath,
    JSON.stringify(
      { version: 3, skills: { [skillName]: { source: 'Fission-AI/OpenSpec', ref } } },
      null,
      2
    ),
    'utf8'
  )
}

/**
 * Write a skill file carrying a pre-2.0 `generatedBy` frontmatter stamp.
 *
 * 1.x generated these stamps; the projection still reads them so a legacy tree keeps its own
 * provenance instead of inheriting the shared lock. The 2.x line itself writes no such field.
 */
async function writeLegacyStampedSkill(filePath: string, generatedBy: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  await writeFile(filePath, `---\nmetadata:\n  generatedBy: "${generatedBy}"\n---\n`, 'utf8')
}

/** Write a 2.x-shaped skill file: frontmatter identity only, no provenance stamp. */
async function writeUnstampedSkill(filePath: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  await writeFile(
    filePath,
    '---\nname: openspec-explore\ndescription: test\nmetadata:\n  author: openspec\n---\n\nbody\n',
    'utf8'
  )
}

/** Write `skillsScope: project` into the project config, the 2.x project-local-copy lever. */
async function keepProjectSkills(projectDir: string): Promise<void> {
  await mkdir(join(projectDir, 'openspec'), { recursive: true })
  await writeFile(join(projectDir, 'openspec', 'config.yaml'), 'skillsScope: project\n', 'utf8')
}

describe('getToolInitStates', () => {
  let tempDir: string
  let tempHome: string
  const savedEnv = new Map<string, string | undefined>()

  /** Steer every user-global observation root at the test's own temp directories. */
  function isolateHomes(projectDir: string, homeDir: string): void {
    process.env.HOME = homeDir
    process.env.USERPROFILE = homeDir
    process.env.CODEX_HOME = join(projectDir, 'codex-home')
    // The installer lock relocates with XDG_STATE_HOME; a dirty ambient value would otherwise
    // shadow every fixture's own provenance.
    delete process.env.XDG_STATE_HOME
  }

  beforeEach(async () => {
    tempDir = await createTempDir()
    tempHome = await createTempDir()
    for (const name of ['CODEX_HOME', 'HOME', 'USERPROFILE', 'XDG_STATE_HOME']) {
      savedEnv.set(name, process.env[name])
    }
    isolateHomes(tempDir, tempHome)
    clearCache()
  })

  afterEach(async () => {
    for (const [name, previous] of savedEnv) {
      if (previous === undefined) delete process.env[name]
      else process.env[name] = previous
    }
    savedEnv.clear()
    clearCache()
    await closeAllWatchers()
    await cleanupTempDir(tempDir)
    await cleanupTempDir(tempHome)
  })

  it('projects the shared global copy from the installer lock for a universal .agents tool', async () => {
    await writeUnstampedSkill(join(tempHome, '.agents', 'skills', 'openspec-explore', 'SKILL.md'))
    await writeSkillsLock(tempHome, 'v2.5.0')

    const states = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'agents')

    expect(state).toMatchObject({
      status: 'initialized',
      readiness: 'initialized',
      skillsScope: { kind: 'shared-global', skillsRoot: resolveSharedGlobalSkillsDir() },
      expectedSkillCount: 1,
      presentExpectedSkillCount: 1,
      // Provenance is the lock's release ref, not a SKILL.md field the 2.x line no longer writes.
      generatedByVersion: '2.5.0',
      issues: [],
    })
    // 2.0 stopped emitting command files: nothing is ever expected on that surface.
    expect(state?.expectedCommandCount).toBe(0)
    expect(state?.presentExpectedCommandCount).toBe(0)
    expect(state?.missingSkillWorkflows).toEqual([])
    expect(state?.missingCommandWorkflows).toEqual([])
  })

  it('reads the installer lock from XDG_STATE_HOME when it relocates', async () => {
    const stateHome = join(tempHome, 'xdg-state')
    process.env.XDG_STATE_HOME = stateHome
    await writeUnstampedSkill(join(tempHome, '.agents', 'skills', 'openspec-explore', 'SKILL.md'))
    await mkdir(join(stateHome, 'skills'), { recursive: true })
    await writeFile(
      join(stateHome, 'skills', '.skill-lock.json'),
      JSON.stringify({ version: 3, skills: { 'openspec-explore': { ref: 'v2.5.0' } } }),
      'utf8'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
    })

    expect(states.find((entry) => entry.toolId === 'agents')).toMatchObject({
      status: 'initialized',
      generatedByVersion: '2.5.0',
    })
  })

  it('applies lock provenance only to a tool that actually delivered skills', async () => {
    // The lock is shared state, so it must not launder an uninstalled tool into looking
    // provenanced: nothing is on Claude Code's delivery tree, so nothing inherits the ref.
    await writeSkillsLock(tempHome, 'v2.5.0')

    const states = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
    })

    expect(states.find((entry) => entry.toolId === 'claude')).toMatchObject({
      status: 'uninitialized',
      generatedByVersion: null,
      issues: [],
    })
  })

  it('projects the project-local copy under the tool skills dir when the config keeps own skills', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-apply-change', 'SKILL.md'),
      '2.5.0'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore', 'apply'],
    })
    const state = states.find((entry) => entry.toolId === 'claude')

    expect(state).toMatchObject({
      status: 'initialized',
      readiness: 'initialized',
      skillsScope: { kind: 'project', skillsDir: '.claude' },
      expectedSkillCount: 2,
      presentExpectedSkillCount: 2,
      expectedCommandCount: 0,
      presentExpectedCommandCount: 0,
      generatedByVersion: '2.5.0',
    })
  })

  it('accepts the explicit project-local-copy option instead of the config key', async () => {
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
      projectKeepsOwnSkills: true,
    })

    expect(states.find((entry) => entry.toolId === 'claude')).toMatchObject({
      status: 'initialized',
      skillsScope: { kind: 'project', skillsDir: '.claude' },
    })
  })

  it('treats the retired delivery policy as inert across skills, commands, and both', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )

    const projections = await Promise.all(
      (['skills', 'commands', 'both'] as const).map((delivery) =>
        getToolInitStates(tempDir, { delivery, workflows: ['explore'] })
      )
    )
    const claudeStates = projections.map((states) =>
      states.find((entry) => entry.toolId === 'claude')
    )

    // The retired key must not gate what is reported as expected: 2.3 always expects skills and
    // never expects command files, whichever value a pre-2.0 project still stores.
    expect(claudeStates.map((state) => state?.status)).toEqual([
      'initialized',
      'initialized',
      'initialized',
    ])
    expect(claudeStates.map((state) => state?.expectedCommandCount)).toEqual([0, 0, 0])
    expect(claudeStates.map((state) => state?.expectedSkillCount)).toEqual([1, 1, 1])
  })

  it('reports partial when an expected skill is missing', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore', 'apply'],
    })
    const state = states.find((entry) => entry.toolId === 'claude')

    expect(state).toMatchObject({
      status: 'partial',
      readiness: 'partial',
      missingSkillWorkflows: ['apply'],
      presentExpectedSkillCount: 1,
      expectedSkillCount: 2,
    })
  })

  it('reports partial when stale workflows are still present', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-apply-change', 'SKILL.md'),
      '2.5.0'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'claude')

    expect(state?.status).toBe('partial')
    expect(state?.unexpectedSkillWorkflows).toEqual(['apply'])
  })

  it('projects Codex at the shared root with .codex as legacy migration evidence', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.agents', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'codex')

    expect(state).toBeDefined()
    expect(state?.status).toBe('initialized')
    expect(state?.expectedSkillCount).toBe(1)
    expect(state?.presentExpectedSkillCount).toBe(1)
    expect(state?.expectedCommandCount).toBe(0)
    expect(state?.skillsScope).toEqual({ kind: 'project', skillsDir: '.agents' })
    expect(state?.legacySkillRoots).toEqual(['.codex'])
  })

  it('reports Codex .codex skills as migration evidence without treating .codex as current', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.codex', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'codex')

    expect(state?.status).toBe('migration-required')
    expect(state?.readiness).toBe('partial')
    expect(state?.missingSkillWorkflows).toEqual(['explore'])
    expect(state).toHaveProperty('migration.from', '.codex')
    expect(state).toHaveProperty('migration.to', '.agents')
    expect(state).toHaveProperty('migration.needsConsent', false)
    expect(state).toHaveProperty('migration.skillFiles', 1)
  })

  it('reports allowlisted legacy Codex prompts as cleanup-needed beside shared-root skills', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.agents', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )
    await writeArtifact(join(tempDir, 'codex-home', 'prompts', 'opsx-explore.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'codex')

    expect(state?.status).toBe('cleanup-needed')
    expect(state?.expectedSkillCount).toBe(1)
    expect(state?.expectedCommandCount).toBe(0)
    expect(state).toHaveProperty('generatedByVersion', '2.5.0')
    expect(state).toHaveProperty('cleanup.required', true)
    expect(state).toHaveProperty('cleanup.workflows', ['explore'])
  })

  it('observes MiniMax Code at its dedicated global root without project-local artifacts', async () => {
    await writeLegacyStampedSkill(
      join(tempHome, '.minimax', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'minimax-code')

    expect(state).toBeDefined()
    expect(state?.status).toBe('initialized')
    expect(state?.readiness).toBe('initialized')
    // A dedicated global folder is never collapsed into the shared copy, and the scope carries the
    // absolute root because the global folder is an installer fact, not a naming convention.
    expect(state?.skillsScope).toEqual({
      kind: 'dedicated-global',
      skillsRoot: resolveGlobalSkillsInventoryDir('.minimax'),
    })
    expect(state?.expectedSkillCount).toBe(1)
    expect(state?.presentExpectedSkillCount).toBe(1)
    expect(state?.expectedCommandCount).toBe(0)
    expect(state?.cleanup).toBeUndefined()
    expect(state?.migration).toBeUndefined()
    // A universal tool in the same projection resolves the shared global tree instead.
    expect(states.find((entry) => entry.toolId === 'rovodev')).toMatchObject({
      skillsScope: { kind: 'dedicated-global' },
    })
    expect(states.find((entry) => entry.toolId === 'agents')?.skillsScope).toEqual({
      kind: 'shared-global',
      skillsRoot: resolveSharedGlobalSkillsDir(),
    })
    // The two inventories are physically distinct directories.
    expect(resolveSharedGlobalSkillsDir()).not.toBe(resolveGlobalSkillsInventoryDir('.minimax'))
  })

  it('resolves goose and zencoder to the shared global root under the 2.5 catalog facts', () => {
    const goose = AGENT_DELIVERY_REGISTRY.find((tool) => tool.value === 'goose')
    const zencoder = AGENT_DELIVERY_REGISTRY.find((tool) => tool.value === 'zencoder')
    expect(goose).toBeDefined()
    expect(zencoder).toBeDefined()
    // Both entries resolve to the shared-global scope (not the goose catalog string
    // `.config/goose/skills`, which stays a catalog fact rather than a delivery target).
    expect(resolveToolSkillsScope(goose!)).toEqual({
      kind: 'shared-global',
      skillsRoot: resolveSharedGlobalSkillsDir(),
    })
    expect(resolveToolSkillsScope(zencoder!)).toEqual({
      kind: 'shared-global',
      skillsRoot: resolveSharedGlobalSkillsDir(),
    })
  })

  it('reports stale generated versions independently from artifact completeness', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '1.6.4'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'claude')

    expect(state?.status).toBe('stale-version')
    expect(state?.readiness).toBe('initialized')
    expect(state?.issues).toEqual(['stale-version'])
    expect(state).toHaveProperty('generatedByVersion', '1.6.4')
  })

  it('treats absent provenance as current instead of claiming an unearned staleness', async () => {
    await keepProjectSkills(tempDir)
    await writeUnstampedSkill(join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'))

    // The 2.x line records provenance only for global installs (the installer lock); a
    // project-scope install writes none at all. Absence therefore cannot be evidence of staleness, or every
    // project would read stale immediately after a successful `init`.
    const absent = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
      generatorVersion: '2.5.0',
    })
    expect(absent.find((entry) => entry.toolId === 'claude')).toMatchObject({
      readiness: 'initialized',
      status: 'initialized',
      generatedByVersion: null,
      issues: [],
    })

    // A stamp that does exist still governs currency, whichever line wrote it: a 2.5 stamp reads
    // current under the 2.5 gate.
    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )
    clearCache()
    const runtimeMatched = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
      generatorVersion: '2.5.0',
    })
    expect(runtimeMatched.find((entry) => entry.toolId === 'claude')).toMatchObject({
      readiness: 'initialized',
      status: 'initialized',
      generatedByVersion: '2.5.0',
      issues: [],
    })
  })

  it('treats every stable 2.5.x release ref as current regardless of the runtime patch', async () => {
    await writeUnstampedSkill(join(tempHome, '.claude', 'skills', 'openspec-explore', 'SKILL.md'))
    await writeSkillsLock(tempHome, 'v2.5.9')

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
      generatorVersion: PINNED_AGENT_GENERATOR_VERSION,
    })
    const state = states.find((entry) => entry.toolId === 'claude')

    expect(PINNED_AGENT_GENERATOR_VERSION).toBe('2.5.0')
    expect(state).toMatchObject({
      readiness: 'initialized',
      status: 'initialized',
      generatedByVersion: '2.5.9',
      issues: [],
    })
  })

  it('flags below-admitted generator versions stale inside an admitted session', async () => {
    await keepProjectSkills(tempDir)
    // The retired 1.x history, earlier 2.x minors, and the just-retired 2.4 line are
    // below-admitted: trees those lines generated must read stale under a 2.5 session.
    for (const belowAdmitted of [
      '1.17.0',
      '1.17.2',
      '1.16.1',
      '1.15.3',
      '1.14.2',
      '1.13.2',
      '1.12.0',
      '1.11.0',
      '1.10.2',
      '1.9.0',
      '2.2.9',
      '2.3.0',
      '2.3.4',
      '2.4.0',
      '2.4.2',
      '2.4.9',
    ] as const) {
      await writeLegacyStampedSkill(
        join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
        belowAdmitted
      )
      clearCache()

      const states = await getToolInitStates(tempDir, {
        delivery: 'skills',
        workflows: ['explore'],
        generatorVersion: PINNED_AGENT_GENERATOR_VERSION,
      })
      const state = states.find((entry) => entry.toolId === 'claude')

      expect(state).toMatchObject({
        readiness: 'initialized',
        status: 'stale-version',
        generatedByVersion: belowAdmitted,
        issues: ['stale-version'],
      })
    }
  })

  it('flags a below-admitted release ref in the installer lock stale as well', async () => {
    await writeUnstampedSkill(join(tempHome, '.agents', 'skills', 'openspec-explore', 'SKILL.md'))
    await writeSkillsLock(tempHome, 'v1.17.0')

    const states = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
      generatorVersion: PINNED_AGENT_GENERATOR_VERSION,
    })

    // Currency follows the physical provenance, not the runtime: a tool installed by the retired
    // 1.17 line is stale even though the admitted session is 2.5.
    expect(states.find((entry) => entry.toolId === 'agents')).toMatchObject({
      status: 'stale-version',
      readiness: 'initialized',
      generatedByVersion: '1.17.0',
      issues: ['stale-version'],
    })
  })

  it('reports legacy Qwen command files as removable cleanup evidence, never as current delivery', async () => {
    await keepProjectSkills(tempDir)
    await writeArtifact(join(tempDir, '.qwen', 'commands', 'opsx-explore.toml'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'qwen')

    expect(state).toMatchObject({
      readiness: 'uninitialized',
      status: 'cleanup-needed',
      expectedCommandCount: 0,
      missingSkillWorkflows: ['explore'],
      issues: ['cleanup-needed'],
    })
    expect(state?.cleanup?.paths).toEqual([join(tempDir, '.qwen', 'commands', 'opsx-explore.toml')])
    expect(state?.cleanup?.workflows).toEqual(['explore'])
    expect(state?.cleanup?.replacementLabel).toBe('OpenSpec 2.5 Agent delivery')
  })

  it('keeps a legacy command artifact as unexpected evidence beside a complete skill tree', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.qwen', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )
    await writeArtifact(join(tempDir, '.qwen', 'commands', 'opsx-explore.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })

    // The skill tree is complete, but a pre-2.0 command file still exists: the 2.5 line expects
    // no command artifact at all, so the leftover surfaces as removable evidence and the tool
    // stops reading as fully initialized.
    expect(states.find((entry) => entry.toolId === 'qwen')).toMatchObject({
      status: 'partial',
      readiness: 'partial',
      expectedCommandCount: 0,
      detectedCommandCount: 1,
      unexpectedCommandWorkflows: ['explore'],
      generatedByVersion: '2.5.0',
    })
    // The universal `.agents` target stays a separate physical inventory.
    expect(states.find((entry) => entry.toolId === 'agents')).toMatchObject({
      status: 'uninitialized',
      skillsScope: { kind: 'project', skillsDir: '.agents' },
    })
  })

  it('reports Windsurf artifacts as a consent-gated Devin migration without deleting them', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.windsurf', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )
    await writeArtifact(join(tempDir, '.windsurf', 'workflows', 'opsx-explore.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })

    expect(states.find((entry) => entry.toolId === 'windsurf')).toBeUndefined()
    const state = states.find((entry) => entry.toolId === 'devin')
    expect(state?.status).toBe('migration-required')
    expect(state?.readiness).toBe('partial')
    expect(state?.issues).toContain('migration-required')
    expect(state).toHaveProperty('migration.from', '.windsurf')
    expect(state).toHaveProperty('migration.to', '.devin')
    expect(state).toHaveProperty('migration.needsConsent', true)
    expect(state).toHaveProperty('migration.skillFiles', 1)
    expect(state).toHaveProperty('migration.commandFiles', 1)
  })

  it('treats the OpenCode legacy command directory as legacy-compatible evidence', async () => {
    await keepProjectSkills(tempDir)
    await writeArtifact(join(tempDir, '.opencode', 'command', 'opsx-explore.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'commands',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'opencode')

    // The historical `.opencode/command/` generation is still recognized as this tool's command
    // path, so the file is legacy evidence rather than an unrelated leftover — but the 2.5 line
    // expects no command artifact, so it can never make the tool current. Absent provenance adds no
    // staleness claim of its own: the leftover command surface is the only defect.
    expect(state).toMatchObject({
      status: 'partial',
      readiness: 'partial',
      expectedCommandCount: 0,
      detectedCommandCount: 1,
      legacyCommandWorkflows: ['explore'],
      unexpectedCommandWorkflows: ['explore'],
      missingSkillWorkflows: ['explore'],
      generatedByVersion: null,
      issues: [],
    })
  })

  it('retires legacy Kilo workflow commands per artifact instead of wildcard cleanup paths', async () => {
    await keepProjectSkills(tempDir)
    // Kilo's commands rotated to `.kilo/command/`; a leftover legacy-generation `opsx-*.md` file
    // must surface as per-workflow legacy evidence, never as a wildcard cleanup path.
    await writeArtifact(join(tempDir, '.kilocode', 'workflows', 'opsx-explore.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'commands',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'kilocode')

    expect(state?.legacyCommandWorkflows).toEqual(['explore'])
    expect(state?.missingCommandWorkflows).toEqual([])
    // The `.kilocode/workflows/opsx-*.md` cleanup pattern is ambiguity-skipped because it
    // collides with the entry's legacy command pathTemplate, so no path is collected.
    expect(state?.cleanup).toBeUndefined()
  })

  it('never marks the live .kilo/command folder as Kilo cleanup-owned', async () => {
    await keepProjectSkills(tempDir)
    await writeArtifact(join(tempDir, '.kilo', 'command', 'opsx-explore.md'))
    await writeArtifact(join(tempDir, '.kilocode', 'workflows', 'opsx-apply.md'))
    await writeArtifact(join(tempDir, '.kilocode', 'workflows', 'openspec-proposal.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'commands',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'kilocode')

    expect(state?.legacyCommandWorkflows).toEqual(['apply'])
    // Cleanup owns only the legacy folder: the wildcard-matched openspec-* file is the sole
    // collected path; the legacy opsx-* generation stays per-artifact evidence and the live
    // `.kilo/command/opsx-explore.md` file never appears in any tool's cleanup result.
    expect(state?.cleanup?.paths).toEqual([
      resolve(tempDir, '.kilocode/workflows/openspec-proposal.md'),
    ])
    for (const entry of states) {
      expect(
        entry.cleanup?.paths.some((path) => path.includes(`${sep}.kilo${sep}command${sep}`)) ??
          false
      ).toBe(false)
    }
  })

  it('collects wildcard-matching user files in the legacy Kilo folder as projection evidence (characterization)', async () => {
    await keepProjectSkills(tempDir)
    // Upstream's own Kilo cleanup is an exact allowlist and would never touch a user's
    // `openspec-custom.md`; the registry's inherited wildcard-projection convention still
    // enumerates it as cleanup evidence. OpenSpecUI deletes nothing itself — this pins the
    // documented projection divergence at the public boundary.
    await writeArtifact(join(tempDir, '.kilocode', 'workflows', 'openspec-custom.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'commands',
      workflows: ['explore'],
    })
    const state = states.find((entry) => entry.toolId === 'kilocode')

    expect(state?.cleanup).toMatchObject({
      required: true,
      kind: 'project-artifacts',
      paths: [resolve(tempDir, '.kilocode/workflows/openspec-custom.md')],
    })
  })

  it('refreshes stale cached file existence after init artifacts are created later', async () => {
    await keepProjectSkills(tempDir)
    const before = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })

    expect(before.find((entry) => entry.toolId === 'claude')?.status).toBe('uninitialized')

    await writeLegacyStampedSkill(
      join(tempDir, '.claude', 'skills', 'openspec-explore', 'SKILL.md'),
      '2.5.0'
    )

    const after = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })

    expect(after.find((entry) => entry.toolId === 'claude')?.status).toBe('initialized')
  })

  it('retains the selected 2.5 registry across replacement emissions', async () => {
    await keepProjectSkills(tempDir)
    const admitted = selectAgentDeliveryRegistry('2.5.0')
    expect(admitted).toHaveLength(ADMITTED_ENTRY_COUNT)
    const environment = new ReactiveObservationEnvironment()
    const releaseRoot = await environment.acquireRoot(tempDir)
    const context = new ReactiveContext()
    const projection = context.stream(
      createToolInitStateProjection(tempDir, {
        delivery: 'skills',
        workflows: ['update'],
        registry: admitted,
      })
    )

    try {
      const initial = await projection.next()
      expect(initial.done).toBe(false)
      expect(initial.value).toHaveLength(ADMITTED_ENTRY_COUNT)
      // The 2.5 snapshot keeps every carried physical fact: Antigravity's shared-root reality,
      // zed, the 1.12 codeassistant entry, the 1.14 gsd/warp entries, and the 38 generated
      // installer-catalog tools.
      const antigravity = initial.value.find(
        (entry: ToolInitState) => entry.toolId === 'antigravity'
      )
      expect(antigravity?.skillsScope).toEqual({ kind: 'project', skillsDir: '.agents' })
      expect(antigravity?.requiresIdeRestart).toBe(true)
      expect(initial.value.some((entry: ToolInitState) => entry.toolId === 'zed')).toBe(true)
      expect(initial.value.some((entry: ToolInitState) => entry.toolId === 'command-code')).toBe(
        true
      )
      expect(initial.value.some((entry: ToolInitState) => entry.toolId === 'codeassistant')).toBe(
        true
      )
      expect(
        initial.value.find((entry: ToolInitState) => entry.toolId === 'gsd')?.skillsScope
      ).toEqual({ kind: 'project', skillsDir: '.agents' })
      expect(initial.value.some((entry: ToolInitState) => entry.toolId === 'warp')).toBe(true)
      // Catalog-only targets and the retired Amazon Q tool are separate facts.
      expect(initial.value.some((entry: ToolInitState) => entry.toolId === 'adal')).toBe(true)
      expect(initial.value.some((entry: ToolInitState) => entry.toolId === 'amazon-q')).toBe(false)

      // A filesystem mutation forces a replacement emission through the rebuilt options; the
      // 2.5 selection must survive it rather than reverting to the global newest inventory.
      const mutatedArtifact = join(tempDir, '.claude', 'skills', 'openspec-update', 'SKILL.md')
      await mkdir(dirname(mutatedArtifact), { recursive: true })
      await writeFile(mutatedArtifact, 'probe', 'utf8')
      await settleReactivePathMutation(mutatedArtifact)
      const replacement = await projection.next()
      expect(replacement.done).toBe(false)
      expect(replacement.value).toHaveLength(ADMITTED_ENTRY_COUNT)
      expect(
        replacement.value.find((entry: ToolInitState) => entry.toolId === 'antigravity')
          ?.skillsScope
      ).toEqual({ kind: 'project', skillsDir: '.agents' })
      expect(replacement.value.some((entry: ToolInitState) => entry.toolId === 'zed')).toBe(true)
      expect(
        replacement.value.some((entry: ToolInitState) => entry.toolId === 'codeassistant')
      ).toBe(true)
      expect(replacement.value.some((entry: ToolInitState) => entry.toolId === 'gsd')).toBe(true)
    } finally {
      await projection.return(undefined)
      await releaseRoot()
      await environment.dispose()
    }
  })

  it('projects Antigravity current roots at .agents with .agent as after-generation migration evidence', async () => {
    await keepProjectSkills(tempDir)
    // A legacy `.agent` tree stays migration evidence while the current `.agents` roots read missing.
    await writeLegacyStampedSkill(
      join(tempDir, '.agent', 'skills', 'openspec-explore', 'SKILL.md'),
      '1.10.3'
    )

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
      generatorVersion: '2.5.0',
    })
    const state = states.find((entry) => entry.toolId === 'antigravity')

    expect(state).toMatchObject({
      readiness: 'partial',
      status: 'migration-required',
      skillsScope: { kind: 'project', skillsDir: '.agents' },
      legacySkillRoots: ['.agent'],
      migration: {
        from: '.agent',
        to: '.agents',
        needsConsent: false,
        skillFiles: 1,
        commandFiles: 0,
      },
    })
    // The legacy stamp governs staleness, and the current roots are still unpopulated.
    expect(state?.issues).toEqual(['stale-version', 'migration-required'])
    expect(state?.generatedByVersion).toBe('1.10.3')
    expect(state?.missingSkillWorkflows).toEqual(['explore'])
  })

  it('projects no per-tool states for retired below-range series selections', async () => {
    await keepProjectSkills(tempDir)
    // No retired 1.x window is admitted, so a projection bound to that selection observes zero
    // tools instead of a stale per-series snapshot.
    await writeLegacyStampedSkill(
      join(tempDir, '.agent', 'skills', 'openspec-explore', 'SKILL.md'),
      '1.10.3'
    )
    await writeArtifact(join(tempDir, '.agent', 'workflows', 'opsx-explore.md'))

    for (const retired of ['1.17.0', '1.16.1', '1.13.1', '1.12.1', '1.11.2', '1.10.1'] as const) {
      expect(selectAgentDeliveryRegistry(retired)).toEqual([])
      const states = await getToolInitStates(tempDir, {
        delivery: 'both',
        workflows: ['explore'],
        generatorVersion: retired,
        registry: selectAgentDeliveryRegistry(retired),
      })
      expect(states).toEqual([])
    }
    // Amazon Q is retired rather than merely version-gated: a 2.5 projection never lists it.
    const admittedStates = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['explore'],
    })
    expect(admittedStates).toHaveLength(ADMITTED_ENTRY_COUNT)
    expect(admittedStates.some((entry) => entry.toolId === 'amazon-q')).toBe(false)
  })

  it('bounds observation fanout by physical inventory, not by path or workflow count', async () => {
    await keepProjectSkills(tempDir)
    // The pooled settlement cadence is read when the interval starts, so a recognizable value
    // proves the single non-liveness interval below is that pooled interval rather than a
    // per-path poll.
    process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS = '1234'
    // The spy must exist before the first lease: `acquireWatcherRoot` starts the pooled interval
    // synchronously on the 0 -> 1 reference transition.
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval')

    const settlementCadenceMs = Number(process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS)
    const intervals = (): number[] => setIntervalSpy.mock.calls.map((call) => Number(call[1]))
    const tiered = () => {
      const all = intervals()
      return {
        pooled: all.filter((delay) => delay === settlementCadenceMs).length,
        liveness: all.filter((delay) => delay === PATH_LIVENESS_INTERVAL_MS).length,
        missingPath: all.filter((delay) => delay === MISSING_PATH_POLL_MS).length,
        unknown: all.filter(
          (delay) =>
            delay !== settlementCadenceMs &&
            delay !== PATH_LIVENESS_INTERVAL_MS &&
            delay !== MISSING_PATH_POLL_MS
        ).length,
      }
    }

    const measureRegistration = async (workflows: readonly string[]) => {
      clearCache()
      await closeAllWatchers()
      // Each measurement owns its own timer set: the pooled interval is per process and the
      // liveness probe is per watcher, so an accumulating spy would compare scene sizes instead
      // of tiers.
      setIntervalSpy.mockClear()
      const environment = new ReactiveObservationEnvironment()
      const releaseRoot = await environment.acquireRoot(tempDir)
      const context = new ReactiveContext()
      const projection = context.stream(
        createToolInitStateProjection(tempDir, { delivery: 'commands', workflows })
      )
      try {
        const initial = await projection.next()
        expect(initial.done).toBe(false)
        return {
          entries: initial.value.length,
          cacheStates: getCacheSize(),
          watcherSubscriptions: getActiveWatcherCount(),
          // Read while the lease is still held: the pooled interval exists only while a root
          // lease does, so tearing the environment down first would always report zero.
          activeTimers: getSettlementDiagnostics().activeTimers,
          timers: tiered(),
        }
      } finally {
        await projection.return(undefined)
        await releaseRoot()
        await environment.dispose()
      }
    }

    try {
      const singleWorkflow = await measureRegistration(['update'])
      expect(singleWorkflow.entries).toBe(ADMITTED_ENTRY_COUNT)
      // Exactly one pooled settlement interval exists for the whole process, however many
      // physical watchers the projection arms.
      expect(singleWorkflow.timers.pooled).toBe(1)
      expect(singleWorkflow.activeTimers).toBe(1)
      // No delay outside the three declared production tiers.
      expect(singleWorkflow.timers.unknown).toBe(0)

      // Registrations follow the physical inventory, not the desired workflow list.
      const allWorkflows = await measureRegistration([
        'explore',
        'apply',
        'update',
        'archive',
        'sync',
        'verify',
        'new',
        'ff',
        'onboard',
        'propose',
        'continue',
        'bulk-archive',
      ])
      expect(allWorkflows.entries).toBe(ADMITTED_ENTRY_COUNT)
      expect(allWorkflows.cacheStates).toBe(singleWorkflow.cacheStates)
      expect(allWorkflows.watcherSubscriptions).toBe(singleWorkflow.watcherSubscriptions)
      expect(allWorkflows.timers).toEqual(singleWorkflow.timers)

      // And they stay bounded by the inventory: at most one skills root plus one command-artifact
      // directory per admitted tool.
      const ceiling = ADMITTED_ENTRY_COUNT * REGISTRATION_CEILING_PER_TOOL
      expect(singleWorkflow.cacheStates).toBeLessThanOrEqual(ceiling)
      expect(singleWorkflow.watcherSubscriptions).toBeLessThanOrEqual(ceiling)
      // Liveness probes are per watcher, never more.
      expect(singleWorkflow.timers.liveness).toBeLessThanOrEqual(
        singleWorkflow.watcherSubscriptions
      )
      // The missing-path fallback is a fixed handful of roots, not a per-path tier.
      expect(singleWorkflow.timers.missingPath).toBeLessThanOrEqual(4)

      // One new artifact directory adds at most two physical registrations and no new timer tier.
      const beforeArtifact = {
        cacheStates: getCacheSize(),
        watcherSubscriptions: getActiveWatcherCount(),
        timers: tiered(),
      }
      const artifact = join(tempDir, '.claude', 'commands', 'opsx', 'explore.md')
      await writeArtifact(artifact)
      await settleReactivePathMutation(artifact)
      expect(getCacheSize()).toBeLessThanOrEqual(beforeArtifact.cacheStates + 2)
      expect(getActiveWatcherCount()).toBeLessThanOrEqual(beforeArtifact.watcherSubscriptions + 2)
      const afterArtifact = tiered()
      expect(afterArtifact.pooled).toBe(1)
      expect(afterArtifact.unknown).toBe(0)
      expect(afterArtifact.missingPath).toBeLessThanOrEqual(beforeArtifact.timers.missingPath + 1)
    } finally {
      setIntervalSpy.mockRestore()
      delete process.env.OPENSPECUI_SETTLEMENT_INTERVAL_MS
    }
  })

  it('rebinds staged Launch skill creation through existing parent inventories', async () => {
    await keepProjectSkills(tempDir)
    const environment = new ReactiveObservationEnvironment()
    const releaseRoot = await environment.acquireRoot(tempDir)
    const context = new ReactiveContext()
    const controller = new AbortController()
    const emissions: Awaited<ReturnType<typeof getToolInitStates>>[] = []
    const consume = (async () => {
      try {
        for await (const value of context.stream(
          createToolInitStateProjection(tempDir, {
            delivery: 'skills',
            workflows: ['update'],
          }),
          controller.signal
        )) {
          emissions.push(value)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          throw error
        }
      }
    })()

    const waitForNextEmission = async (stage: string, startIndex: number): Promise<void> => {
      await vi.waitFor(() => expect(emissions.length, stage).toBeGreaterThan(startIndex), {
        timeout: 4_000,
      })
    }

    try {
      await waitForNextEmission('initial projection', 0)
      expect(emissions.at(-1)?.find((entry) => entry.toolId === 'codex')?.status).toBe(
        'uninitialized'
      )

      // The tool root's parent inventory is what the projection reads, so creating the tool
      // folder is observable (the tool gains its expected inventory) while creating an empty
      // `skills/` directory is not: nothing the projection reads changes yet. Each stage must
      // still surface the expected count, and the tool may only reach `initialized` once the
      // skill artifact exists.
      const toolRootStart = emissions.length
      await mkdir(join(tempDir, '.agents'))
      await waitForNextEmission('tool root creation', toolRootStart)
      expect(emissions.at(-1)?.find((entry) => entry.toolId === 'codex')?.expectedSkillCount).toBe(
        1
      )
      expect(emissions.at(-1)?.find((entry) => entry.toolId === 'codex')?.status).toBe(
        'uninitialized'
      )

      // An empty inventory directory carries no observable artifact, so it must not flip the
      // tool to `initialized` even if a watcher happens to emit for it.
      await mkdir(join(tempDir, '.agents', 'skills'))
      expect(emissions.at(-1)?.find((entry) => entry.toolId === 'codex')?.status).toBe(
        'uninitialized'
      )

      const skillStart = emissions.length
      await writeLegacyStampedSkill(
        join(tempDir, '.agents', 'skills', 'openspec-update-change', 'SKILL.md'),
        '2.5.0'
      )
      // Slow watchers can emit intermediate projections before the skill pair settles;
      // wait for the terminal status itself, not merely for a new emission count.
      await vi.waitFor(
        () =>
          expect(
            emissions.at(-1)?.find((entry) => entry.toolId === 'codex')?.status,
            `skill artifact creation (after ${skillStart} emissions)`
          ).toBe('initialized'),
        { timeout: 6_000 }
      )
      expect(emissions.at(-1)?.find((entry) => entry.toolId === 'codex')).toMatchObject({
        status: 'initialized',
        expectedSkillCount: 1,
        presentExpectedSkillCount: 1,
        generatedByVersion: '2.5.0',
      })
    } finally {
      controller.abort()
      await consume
      await releaseRoot()
      await environment.dispose()
    }
  })

  it('detects 2.5 update skills for Oh My Pi and Trae with no expected command surface', async () => {
    await keepProjectSkills(tempDir)
    await writeLegacyStampedSkill(
      join(tempDir, '.omp', 'skills', 'openspec-update-change', 'SKILL.md'),
      '2.5.0'
    )
    await writeArtifact(join(tempDir, '.omp', 'commands', 'opsx-update.md'))
    await writeLegacyStampedSkill(
      join(tempDir, '.trae', 'skills', 'openspec-update-change', 'SKILL.md'),
      '2.5.0'
    )
    await writeArtifact(join(tempDir, '.trae', 'commands', 'opsx-update.md'))

    const states = await getToolInitStates(tempDir, {
      delivery: 'both',
      workflows: ['update'],
    })

    // Skills are the complete 2.5 expectation. The pre-2.0 command files beside them are
    // removable leftovers, so the tools read partial rather than initialized.
    for (const toolId of ['oh-my-pi', 'trae']) {
      const state = states.find((entry) => entry.toolId === toolId)
      expect(state).toMatchObject({
        readiness: 'partial',
        status: 'partial',
        expectedSkillCount: 1,
        presentExpectedSkillCount: 1,
        expectedCommandCount: 0,
        presentExpectedCommandCount: 0,
        detectedCommandCount: 1,
        unexpectedCommandWorkflows: ['update'],
      })
      expect(state?.missingSkillWorkflows).toEqual([])
      expect(state?.missingCommandWorkflows).toEqual([])
    }
  })

  it('projects the full admitted inventory for an empty project', async () => {
    // A direct read of the registry still projects the admitted 2.5 reality: 87 tools, every one
    // uninitialized, and no expected command artifact anywhere.
    const states = await getToolInitStates(tempDir, {
      delivery: 'skills',
      workflows: ['explore'],
      registry: AGENT_DELIVERY_REGISTRY,
    })

    expect(states).toHaveLength(ADMITTED_ENTRY_COUNT)
    expect(states.every((entry) => entry.status === 'uninitialized')).toBe(true)
    expect(states.every((entry) => entry.expectedCommandCount === 0)).toBe(true)
  })
})

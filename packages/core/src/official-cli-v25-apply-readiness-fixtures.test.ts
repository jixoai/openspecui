/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Execute the pinned OpenSpec 2.5.0 Apply readiness contract (`instructions apply
 *    --json`) against a real fixture repo: the blocked-state build-order closure and
 *    the ready-state no-delta-specs advisory.
 * 2. Prove `missingPrerequisites` is additive readiness evidence, never a new gate:
 *    the blocked change names the whole prerequisite chain
 *    (`proposal,specs,design,tasks`) beside `missingArtifacts:["tasks"]`, while the
 *    proposal+tasks change stays `ready` with `missingPrerequisites:["specs","design"]`.
 * 3. Prove the ready-state `warnings` advisory names the objective downstream fact
 *    (`openspec validate` fails on the change) plus both remedies (write the delta
 *    specs / declare `skip_specs: true`), matching the Verified CLI observations in
 *    `references/openspec-1.14.0-report.md`.
 * 4. Prove upstream conditional spreading: `warnings` is absent (not `[]`) while
 *    blocked, and `missingArtifacts` is absent while ready.
 * 5. Prove the 1.13.2 tracking-evidence members carried forward on the 1.14 executable:
 *    every standard-schema payload emits `taskTrackingConfigured: true` with
 *    `unavailableTrackingFiles` absent.
 * 6. Prove `trackingFiles` (OpenSpec 2.5 required member) lists every existing tracked
 *    file, each once, across the single/glob/untracked/missing/unreadable branches.
 * 7. Prove glob-tracked aggregation through a project-local custom schema
 *    (`*`-class `apply.tracks` over two files): `tasks`/`progress` aggregate across every
 *    matched file; zero matches keep `taskTrackingConfigured: true` with empty `tasks`
 *    (configured-but-unmatched is not no-tracking) and the tracking-file-missing branch.
 * 8. Prove matched-but-unreadable tracking files (POSIX chmod 000, non-root only)
 *    surface as `unavailableTrackingFiles` absolute-path + reason evidence, the
 *    readable file still contributes tasks, `state` stays `ready` while readable tasks
 *    remain (with the not-verified instruction suffix) and blocks with
 *    "No readable task descriptions are available." when none remain — evidence only,
 *    never a synthesized gate, per `references/openspec-1.13.2-report.md` P1.
 * 9. (2026-10-02, target-openspec-cli-114-line Slice 5) Prove the 1.14 LocatedTask
 *    members on the executed executable: every task carries an absolute `sourcePath`
 *    plus its 1-based `line`, including per-file locations across a glob-tracked
 *    aggregate — verbatim CLI evidence OpenSpecUI never re-derives, per
 *    `references/openspec-1.14.0-report.md` section 2.
 * 10. (2026-10-06, update-openspec-cli-1141) Prove the 1.14.1 completion/archive
 *    separation on the `all_done` state: every tracked task done keeps the state
 *    value, while the instruction reports completion and asks for review or
 *    verification before archiving — the payload never claims the change
 *    "is ready to be archived", per `references/openspec-1.14.1-report.md`.
 *
 * Original request (2026-10-25): "开工"
 *   — target-openspec-cli-15-line Slice 3 moved this suite to the v15 line (pinned
 *   1.15.0 executable through the openspec-cli-115 alias, which the v17 line retires);
 *   the v14-era intents above
 *   are retained verbatim.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates this suite to the v16 line: imports and
 *   identity literals move to the pinned 1.16.1 executable (openspec-cli-116 / v16
 *   helper); the historical v14/v15-era intents above are retained verbatim.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 * Original request (2026-10-06): "官方发布了 v1.14.1，请按照规范更新跟进这个版本"
 *   — in-window patch rotation: the pinned executable moves to 1.14.1 and the new
 *   all_done guidance semantics join the matrix.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; identity literals rotate, no projection change.
 * 2026-12-07 (target/openspec-cli-2): matrix rotation only — the file now runs the
 *   pinned 2.5.0 executable through the v23 helper (v17 identifiers retired). Every
 *   assertion still holds on 2.3 as measured, so no expectation changed.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.5.0; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { chmod, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  PINNED_OPENSPEC_V25_VERSIONS,
  createPinnedFixtureRoot,
  expectPinnedJsonDiscipline,
  expectPinnedVersion,
  parsePinnedSuccessJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
  type PinnedOpenspecV25Version,
} from './__tests__/official-cli-v25-fixtures.js'
import { CliApplyInstructionsSuccessSchema } from './cli-contracts/workflow.js'

async function initProject(
  version: PinnedOpenspecV25Version,
  project: string,
  env: NodeJS.ProcessEnv
): Promise<void> {
  const initialized = await runPinnedOpenspec(
    version,
    ['init', project, '--tools=none'],
    project,
    env
  )
  expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
}

async function newChange(
  version: PinnedOpenspecV25Version,
  project: string,
  env: NodeJS.ProcessEnv,
  changeId: string
): Promise<void> {
  const created = await runPinnedOpenspec(version, ['new', 'change', changeId], project, env)
  expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
}

/**
 * Project-local custom schemas for glob-tracked apply evidence
 * (`<project>/openspec/schemas/<name>/schema.yaml`, the first resolution hop).
 *
 * The fixture scope is deliberately `*`-class only: the local
 * `opsxPathMatchesPattern` tracked-task matcher stays wildcard-level, and
 * brace/extglob task tracking is a documented boundary (Slice 2 scope note),
 * so the executable matrix proves agreement on the shared wildcard class.
 */
async function writeGlobTrackedSchemas(project: string): Promise<void> {
  await mkdir(join(project, 'openspec', 'schemas', 'glob-tracked'), { recursive: true })
  await writeFile(
    join(project, 'openspec', 'schemas', 'glob-tracked', 'schema.yaml'),
    [
      'name: glob-tracked',
      'version: 1',
      'description: Minimal schema whose apply tracking is a wildcard glob over task files',
      'artifacts:',
      '  - id: proposal',
      '    generates: proposal.md',
      '    description: Proposal document',
      '    template: proposal.md',
      '  - id: tasks',
      '    generates: docs/tasks-*.md',
      '    description: Task files',
      '    template: tasks.md',
      'apply:',
      '  requires: [proposal, tasks]',
      '  tracks: docs/tasks-*.md',
      '',
    ].join('\n')
  )
  // `zero-match` gates apply on proposal only, so a change with no matched task
  // file reaches the tracking-file-missing branch instead of missingArtifacts.
  await mkdir(join(project, 'openspec', 'schemas', 'zero-match'), { recursive: true })
  await writeFile(
    join(project, 'openspec', 'schemas', 'zero-match', 'schema.yaml'),
    [
      'name: zero-match',
      'version: 1',
      'description: Minimal schema whose apply tracking glob matches nothing on this change',
      'artifacts:',
      '  - id: proposal',
      '    generates: proposal.md',
      '    description: Proposal document',
      '    template: proposal.md',
      '  - id: tasks',
      '    generates: docs/tasks-*.md',
      '    description: Task files',
      '    template: tasks.md',
      'apply:',
      '  requires: [proposal]',
      '  tracks: docs/tasks-*.md',
      '',
    ].join('\n')
  )
}

/**
 * The unreadable-tracking fixture needs POSIX permission bits that actually deny
 * read (`chmod 000`): Windows ACLs never map to EACCES here and a root uid
 * bypasses the bits entirely, so both environments would assert a branch the
 * fixture cannot produce.
 */
const RUNS_UNREADABLE_TRACKING_FIXTURE =
  (process.platform === 'darwin' || process.platform === 'linux') &&
  typeof process.getuid === 'function' &&
  process.getuid() !== 0

describe('pinned OpenSpec 2.5 apply readiness fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`names the whole prerequisite chain on the blocked state and stays warning-free on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-apply-blocked`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      await initProject(version, project, env)
      // A scaffolded change carries only its `.openspec.yaml` marker: apply is blocked.
      await newChange(version, project, env, 'blocked-apply')

      const result = await runPinnedOpenspec(
        version,
        ['instructions', 'apply', '--change', 'blocked-apply', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      const apply = parsePinnedSuccessJson(result, (payload) =>
        CliApplyInstructionsSuccessSchema.parse(payload)
      )

      expect(apply.state).toBe('blocked')
      // Apply still blocks on its own first hop only.
      expect(apply.missingArtifacts).toEqual(['tasks'])
      // The 1.13 build-order closure names every not-completed prerequisite.
      expect(apply.missingPrerequisites).toEqual(['proposal', 'specs', 'design', 'tasks'])
      // Warnings fire only outside the blocked state, and conditional spreading keeps
      // the key absent (never `[]`) here.
      expect(apply.warnings).toBeUndefined()
      // 1.13.2 tracking evidence: spec-driven tracks tasks.md, so tracking is
      // configured even before the file exists, and nothing was unreadable.
      expect(apply.taskTrackingConfigured).toBe(true)
      expect(apply.unavailableTrackingFiles).toBeUndefined()
    }, 60_000)

    it(`pairs the ready state with the no-delta-specs advisory and conditional prerequisites on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-apply-ready`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      await newChange(version, project, env, 'no-specs-but-tasks')
      const changeDir = join(project, 'openspec', 'changes', 'no-specs-but-tasks')
      await writeFile(
        join(changeDir, 'proposal.md'),
        '# Proposal\n\nExercise the ready-state no-delta-specs advisory.\n'
      )
      await writeFile(
        join(changeDir, 'tasks.md'),
        ['# Tasks', '', '- [x] Finish the analysis', '- [ ] Implement it', ''].join('\n')
      )

      const result = await runPinnedOpenspec(
        version,
        ['instructions', 'apply', '--change', 'no-specs-but-tasks', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      const apply = parsePinnedSuccessJson(result, (payload) =>
        CliApplyInstructionsSuccessSchema.parse(payload)
      )

      expect(apply.state).toBe('ready')
      expect(apply.progress).toEqual({ total: 2, complete: 1, remaining: 1 })
      // Unblocked: upstream conditionally spreads, so missingArtifacts is absent.
      expect(apply.missingArtifacts).toBeUndefined()
      // Conditional artifacts (specs/design) apply does not gate on stay named as
      // readable next-step evidence on the ready state.
      expect(apply.missingPrerequisites).toEqual(['specs', 'design'])

      // One warning names the objective downstream fact plus both remedies.
      expect(apply.warnings).toHaveLength(1)
      const warning = apply.warnings?.[0] ?? ''
      expect(warning).toContain('no delta specs')
      expect(warning).toContain('does not declare `skip_specs: true`')
      expect(warning).toContain('`openspec validate no-specs-but-tasks` fails')
      expect(warning).toContain('`openspec instructions specs --change no-specs-but-tasks`')
      expect(warning).toContain('add `skip_specs: true`')

      // 1.13.2 tracking evidence: tasks.md is tracked and was readable, so the
      // unavailable member stays absent (never `[]`).
      expect(apply.taskTrackingConfigured).toBe(true)
      expect(apply.unavailableTrackingFiles).toBeUndefined()

      // 1.14 LocatedTask evidence: every task names the absolute file its checkbox
      // lives in plus the 1-based line (tasks.md lines 3 and 4). The payload's
      // changeDir is the canonical absolute base the CLI itself resolved.
      const tasksPath = join(apply.changeDir, 'tasks.md')
      expect(apply.tasks.map((task) => [task.sourcePath, task.line])).toEqual([
        [tasksPath, 3],
        [tasksPath, 4],
      ])
    }, 60_000)

    it(`aggregates tasks across every file matched by a wildcard apply.tracks on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-apply-glob`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      await initProject(version, project, env)
      await writeGlobTrackedSchemas(project)

      const changeDir = join(project, 'openspec', 'changes', 'glob-two-files')
      await mkdir(join(changeDir, 'docs'), { recursive: true })
      await writeFile(join(changeDir, '.openspec.yaml'), 'schema: glob-tracked\n')
      await writeFile(
        join(changeDir, 'proposal.md'),
        '# Proposal\n\nExercise glob-tracked aggregation.\n'
      )
      await writeFile(
        join(changeDir, 'docs', 'tasks-alpha.md'),
        '# Tasks Alpha\n\n- [x] alpha done one\n- [ ] alpha open two\n'
      )
      await writeFile(
        join(changeDir, 'docs', 'tasks-beta.md'),
        '# Tasks Beta\n\n- [x] beta done one\n- [ ] beta open two\n- [ ] beta open three\n'
      )

      const result = await runPinnedOpenspec(
        version,
        ['instructions', 'apply', '--change', 'glob-two-files', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      const apply = parsePinnedSuccessJson(result, (payload) =>
        CliApplyInstructionsSuccessSchema.parse(payload)
      )

      // The 1.13.2 aggregation resolves `apply.tracks` with glob semantics: the
      // two matched files contribute one shared task list (2 + 3 tasks) and one
      // progress total, exactly what the local tracked-task projection must
      // agree with on the wildcard class.
      expect(apply.taskTrackingConfigured).toBe(true)
      // OpenSpec 2.5 trackingFiles lists every matched existing file once, in order.
      expect(apply.trackingFiles).toEqual([
        join(apply.changeDir, 'docs', 'tasks-alpha.md'),
        join(apply.changeDir, 'docs', 'tasks-beta.md'),
      ])
      expect(apply.tasks.map((task) => task.description)).toEqual([
        'alpha done one',
        'alpha open two',
        'beta done one',
        'beta open two',
        'beta open three',
      ])
      // 1.14 LocatedTask evidence across the aggregate: each task carries the
      // absolute path of its own matched file plus its 1-based line inside it
      // (alpha lines 3-4, then beta lines 3-5).
      expect(apply.tasks.map((task) => [task.sourcePath, task.line])).toEqual([
        [join(apply.changeDir, 'docs', 'tasks-alpha.md'), 3],
        [join(apply.changeDir, 'docs', 'tasks-alpha.md'), 4],
        [join(apply.changeDir, 'docs', 'tasks-beta.md'), 3],
        [join(apply.changeDir, 'docs', 'tasks-beta.md'), 4],
        [join(apply.changeDir, 'docs', 'tasks-beta.md'), 5],
      ])
      expect(apply.progress).toEqual({ total: 5, complete: 2, remaining: 3 })
      expect(apply.state).toBe('ready')
      // Every matched file was readable: absent, never an empty array.
      expect(apply.unavailableTrackingFiles).toBeUndefined()
      // The custom schema declares no spec artifact and both required artifacts
      // exist, so no gate or advisory fires beside the tracking evidence.
      expect(apply.missingArtifacts).toBeUndefined()
      expect(apply.missingPrerequisites).toBeUndefined()
      expect(apply.warnings).toBeUndefined()
    }, 60_000)

    it(`lists the standard schema tracking file in trackingFiles on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-apply-trackingfiles-standard`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      await initProject(version, project, env)
      await newChange(version, project, env, 'tracking-standard')
      const changeDir = join(project, 'openspec', 'changes', 'tracking-standard')
      await writeFile(join(changeDir, 'proposal.md'), '# Proposal\n\nTracking files single.\n')
      await writeFile(
        join(changeDir, 'tasks.md'),
        ['# Tasks', '', '- [x] Done step', '- [ ] Open step', ''].join('\n')
      )

      const result = await runPinnedOpenspec(
        version,
        ['instructions', 'apply', '--change', 'tracking-standard', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      const apply = parsePinnedSuccessJson(result, (payload) =>
        CliApplyInstructionsSuccessSchema.parse(payload)
      )

      // OpenSpec 2.5 required member: the absolute path of the one existing tracked file.
      expect(apply.trackingFiles).toEqual([join(apply.changeDir, 'tasks.md')])
      // The deprecated tasks list stays required and readable under the 2.5 window.
      expect(apply.tasks.map((task) => task.description)).toEqual(['Done step', 'Open step'])
      expect(apply.progress).toEqual({ total: 2, complete: 1, remaining: 1 })
      expect(apply.state).toBe('ready')
    }, 60_000)

    it(`keeps tracking configured with empty tasks when the apply.tracks glob matches zero files on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-apply-glob-zero`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      await writeGlobTrackedSchemas(project)

      const changeDir = join(project, 'openspec', 'changes', 'glob-zero-match')
      await mkdir(changeDir, { recursive: true })
      await writeFile(join(changeDir, '.openspec.yaml'), 'schema: zero-match\n')
      await writeFile(
        join(changeDir, 'proposal.md'),
        '# Proposal\n\nExercise zero-match tracking.\n'
      )

      const result = await runPinnedOpenspec(
        version,
        ['instructions', 'apply', '--change', 'glob-zero-match', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      const apply = parsePinnedSuccessJson(result, (payload) =>
        CliApplyInstructionsSuccessSchema.parse(payload)
      )

      // Tracking is configured (the schema sets a non-null `apply.tracks`) even
      // though the glob matched nothing: configured-but-unmatched is a distinct
      // fact from no-tracking, which is why the member is never a synthesized
      // `false` from empty results.
      expect(apply.taskTrackingConfigured).toBe(true)
      expect(apply.trackingFiles).toEqual([])
      expect(apply.tasks).toEqual([])
      expect(apply.progress).toEqual({ total: 0, complete: 0, remaining: 0 })
      // Nothing matched, so nothing was unreadable: the member stays absent.
      expect(apply.unavailableTrackingFiles).toBeUndefined()
      // Apply gates on proposal only; the unmatched tracking file itself is the
      // named blocker, addressed by the tracks basename.
      expect(apply.missingArtifacts).toBeUndefined()
      expect(apply.state).toBe('blocked')
      expect(apply.instruction).toContain('tasks-*.md file is missing and must be created')
    }, 60_000)

    it.skipIf(!RUNS_UNREADABLE_TRACKING_FIXTURE)(
      `reports matched-but-unreadable tracking files as non-gating evidence on OpenSpec ${version}`,
      async () => {
        fixtureRoot = await createPinnedFixtureRoot(
          `cli-${version.replace(/\./g, '')}-apply-unreadable`
        )
        const project = join(fixtureRoot, 'project')
        const env = pinnedFixtureEnv(fixtureRoot)
        await mkdir(project, { recursive: true })

        await expectPinnedVersion(version, project, env)
        await initProject(version, project, env)
        await writeGlobTrackedSchemas(project)

        const changeDir = join(project, 'openspec', 'changes', 'glob-unreadable')
        await mkdir(join(changeDir, 'docs'), { recursive: true })
        await writeFile(join(changeDir, '.openspec.yaml'), 'schema: glob-tracked\n')
        await writeFile(
          join(changeDir, 'proposal.md'),
          '# Proposal\n\nExercise unreadable tracking evidence.\n'
        )
        await writeFile(
          join(changeDir, 'docs', 'tasks-alpha.md'),
          '# Tasks Alpha\n\n- [x] alpha done one\n- [ ] alpha open two\n'
        )
        const lockedPath = join(changeDir, 'docs', 'tasks-beta.md')
        await writeFile(lockedPath, '# Tasks Beta\n\n- [x] beta done one\n- [ ] beta open two\n')
        await chmod(lockedPath, 0o000)
        try {
          const result = await runPinnedOpenspec(
            version,
            ['instructions', 'apply', '--change', 'glob-unreadable', '--json'],
            project,
            env
          )
          expectPinnedJsonDiscipline(result)
          const apply = parsePinnedSuccessJson(result, (payload) =>
            CliApplyInstructionsSuccessSchema.parse(payload)
          )

          // The readable file still contributes its tasks; the unreadable one
          // becomes typed evidence instead of failing the run.
          expect(apply.taskTrackingConfigured).toBe(true)
          // The unreadable tracked file remains listed in trackingFiles (and also appears in
          // unavailableTrackingFiles below), while progress counts readable files only.
          expect(apply.trackingFiles).toEqual([
            join(apply.changeDir, 'docs', 'tasks-alpha.md'),
            join(apply.changeDir, 'docs', 'tasks-beta.md'),
          ])
          expect(apply.tasks.map((task) => task.description)).toEqual([
            'alpha done one',
            'alpha open two',
          ])
          expect(apply.progress).toEqual({ total: 2, complete: 1, remaining: 1 })
          expect(apply.unavailableTrackingFiles).toHaveLength(1)
          const unavailable = apply.unavailableTrackingFiles?.[0]
          // The payload's changeDir is the canonical absolute base the CLI
          // itself resolved, so the evidence path joins against it exactly.
          expect(unavailable?.path).toBe(join(apply.changeDir, 'docs', 'tasks-beta.md'))
          expect(unavailable?.reason).toContain('EACCES')
          // Readable tasks remain, so apply stays ready while completion is
          // explicitly not verified.
          expect(apply.state).toBe('ready')
          expect(apply.instruction).toContain(
            'Task completion is not verified because tracking evidence was unavailable:'
          )
          expect(apply.instruction).toContain(`- ${unavailable?.path}:`)
        } finally {
          // Restore readability before the shared fixture-root cleanup.
          await chmod(lockedPath, 0o600)
        }

        // With zero readable tasks the same evidence blocks apply: state
        // 'all_done' additionally requires every matched file readable.
        const onlyDir = join(project, 'openspec', 'changes', 'glob-unreadable-only')
        await mkdir(join(onlyDir, 'docs'), { recursive: true })
        await writeFile(join(onlyDir, '.openspec.yaml'), 'schema: glob-tracked\n')
        await writeFile(
          join(onlyDir, 'proposal.md'),
          '# Proposal\n\nExercise blocked unreadable tracking.\n'
        )
        const onlyLockedPath = join(onlyDir, 'docs', 'tasks-beta.md')
        await writeFile(onlyLockedPath, '# Tasks Beta\n\n- [x] beta done one\n')
        await chmod(onlyLockedPath, 0o000)
        try {
          const blocked = await runPinnedOpenspec(
            version,
            ['instructions', 'apply', '--change', 'glob-unreadable-only', '--json'],
            project,
            env
          )
          expectPinnedJsonDiscipline(blocked)
          const blockedApply = parsePinnedSuccessJson(blocked, (payload) =>
            CliApplyInstructionsSuccessSchema.parse(payload)
          )

          expect(blockedApply.state).toBe('blocked')
          expect(blockedApply.trackingFiles).toEqual([
            join(blockedApply.changeDir, 'docs', 'tasks-beta.md'),
          ])
          expect(blockedApply.tasks).toEqual([])
          expect(blockedApply.taskTrackingConfigured).toBe(true)
          expect(blockedApply.unavailableTrackingFiles).toHaveLength(1)
          expect(blockedApply.unavailableTrackingFiles?.[0]?.path).toBe(
            join(blockedApply.changeDir, 'docs', 'tasks-beta.md')
          )
          expect(blockedApply.instruction).toContain('No readable task descriptions are available.')
        } finally {
          await chmod(onlyLockedPath, 0o600)
        }
      },
      60_000
    )

    it(`separates tracked-task completion from archive readiness on the all_done state on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-apply-all-done`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      await initProject(version, project, env)
      await newChange(version, project, env, 'all-done')
      const changeDir = join(project, 'openspec', 'changes', 'all-done')
      await writeFile(join(changeDir, 'proposal.md'), '# Proposal\n\nAll-done completion smoke.\n')
      await writeFile(
        join(changeDir, 'tasks.md'),
        ['# Tasks', '', '- [x] First step', '- [x] Second step', ''].join('\n')
      )

      const result = await runPinnedOpenspec(
        version,
        ['instructions', 'apply', '--change', 'all-done', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      const apply = parsePinnedSuccessJson(result, (payload) =>
        CliApplyInstructionsSuccessSchema.parse(payload)
      )

      // 1.14.1 separates completion from archive readiness: every tracked task is
      // done, the state value is unchanged, and the instruction asks for review or
      // verification before archiving instead of declaring archive readiness.
      expect(apply.state).toBe('all_done')
      expect(apply.trackingFiles).toEqual([join(apply.changeDir, 'tasks.md')])
      expect(apply.progress).toEqual({ total: 2, complete: 2, remaining: 0 })
      expect(apply.instruction).toContain('All tracked tasks are complete.')
      expect(apply.instruction).toContain('before archiving')
      expect(apply.instruction).not.toContain('ready to be archived')
      // The retired 1.14.0 phrasing never appears anywhere in the payload.
      expect(JSON.stringify(apply)).not.toContain('ready to be archived')
    }, 60_000)
  }
})

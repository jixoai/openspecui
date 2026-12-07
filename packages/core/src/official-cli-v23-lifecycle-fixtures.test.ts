/**
 * Orthogonal intents (created 2026-12-07 Asia/Shanghai):
 * 1. Prove the 2.3 lifecycle surface end to end on the pinned executable: the hook list, the
 *    `--at` variant, and an authored `description` surviving the projection.
 * 2. Prove the two failure codes are distinct and typed — `invalid_lifecycle_config` for a broken
 *    block, `invalid_lifecycle_hook` for an unknown hook — and that neither is ever answered as a
 *    synthesized empty list.
 * 3. Prove the authored shape differs from the resolved one (mode lives on the trigger upstream),
 *    because writing the decode against the wrong one is the failure this fixture exists to catch.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 * 2026-12-07 (update-openspec-cli-2): CP4 lifecycle-contract fixture.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  PINNED_OPENSPEC_V23_VERSIONS,
  createPinnedFixtureRoot,
  expectPinnedVersion,
  parsePinnedJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
} from './__tests__/official-cli-v23-fixtures.js'
import {
  CliLifecycleActionsResultSchema,
  CliLifecycleFailureCodes,
  CliLifecycleHookActionsSchema,
  isCliLifecycleActions,
} from './cli-contracts/workflow.js'

/** A block upstream accepts: `mode` on the trigger, action keys limited to title/description/instructions. */
const VALID_LIFECYCLE_CONFIG = `schema: spec-driven
lifecycle:
  actions:
    fmt:
      title: Format code
      description: Run the formatter before Apply edits anything
      instructions: Run prettier over the touched files.
  triggers:
    - on: change.apply.before
      action: fmt
      mode: suggest
`

describe('pinned OpenSpec 2.3 lifecycle contract fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V23_VERSIONS) {
    it(`projects the resolved hook list on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-lifecycle-list`
      )
      const root = rootOrThrow(fixtureRoot)
      const project = join(root, 'project')
      const env = pinnedFixtureEnv(root)
      await mkdir(join(project, 'openspec'), { recursive: true })
      await expectPinnedVersion(version, project, env)
      await writeFile(join(project, 'openspec', 'config.yaml'), VALID_LIFECYCLE_CONFIG)

      const listed = await runPinnedOpenspec(
        version,
        ['lifecycle', 'actions', '--json'],
        project,
        env
      )
      expect(listed.exitCode, listed.stdout + '\n' + listed.stderr).toBe(0)
      const document = parsePinnedJson(listed, (payload) =>
        CliLifecycleActionsResultSchema.parse(payload)
      )
      expect(isCliLifecycleActions(document)).toBe(true)
      if (!isCliLifecycleActions(document)) return
      expect(document.hooks).toHaveLength(1)
      expect(document.hooks[0]).toMatchObject({
        hook: 'change.apply.before',
        actions: [
          {
            id: 'fmt',
            // The resolved projection carries `mode`, which the authored config puts on the trigger.
            mode: 'suggest',
            title: 'Format code',
            description: 'Run the formatter before Apply edits anything',
          },
        ],
      })

      const at = await runPinnedOpenspec(
        version,
        ['lifecycle', 'actions', '--at', 'change.apply.before', '--json'],
        project,
        env
      )
      expect(at.exitCode, at.stdout + '\n' + at.stderr).toBe(0)
      const hookDocument = parsePinnedJson(at, (payload) =>
        CliLifecycleHookActionsSchema.parse(payload)
      )
      expect(hookDocument.hook).toBe('change.apply.before')
      expect(hookDocument.actions.map((action) => action.id)).toEqual(['fmt'])
    }, 120_000)

    it(`answers no hooks for a project without a lifecycle block on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-lifecycle-empty`
      )
      const root = rootOrThrow(fixtureRoot)
      const project = join(root, 'project')
      const env = pinnedFixtureEnv(root)
      await mkdir(join(project, 'openspec'), { recursive: true })
      await expectPinnedVersion(version, project, env)
      await writeFile(join(project, 'openspec', 'config.yaml'), 'schema: spec-driven\n')

      const listed = await runPinnedOpenspec(
        version,
        ['lifecycle', 'actions', '--json'],
        project,
        env
      )
      expect(listed.exitCode, listed.stdout + '\n' + listed.stderr).toBe(0)
      const document = parsePinnedJson(listed, (payload) =>
        CliLifecycleActionsResultSchema.parse(payload)
      )
      // An empty project is a real answer, not an error — the distinction the contract must keep.
      expect(isCliLifecycleActions(document)).toBe(true)
      if (isCliLifecycleActions(document)) expect(document.hooks).toEqual([])
    }, 120_000)

    it(`keeps the two lifecycle failure codes distinct on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-lifecycle-fail`
      )
      const root = rootOrThrow(fixtureRoot)
      const project = join(root, 'project')
      const env = pinnedFixtureEnv(root)
      await mkdir(join(project, 'openspec'), { recursive: true })
      await expectPinnedVersion(version, project, env)

      // (a) A broken block: typed config failure, never an empty hook list.
      await writeFile(
        join(project, 'openspec', 'config.yaml'),
        'schema: spec-driven\nlifecycle: nope\n'
      )
      const broken = await runPinnedOpenspec(
        version,
        ['lifecycle', 'actions', '--json'],
        project,
        env
      )
      expect(broken.exitCode, broken.stdout + '\n' + broken.stderr).toBe(1)
      const brokenDocument = parsePinnedJson(broken, (payload) =>
        CliLifecycleActionsResultSchema.parse(payload)
      )
      expect(isCliLifecycleActions(brokenDocument)).toBe(false)
      expect(brokenDocument).toMatchObject({
        status: [{ code: CliLifecycleFailureCodes.invalidConfig, severity: 'error' }],
      })

      // The same broken block must not take unrelated commands down with it.
      const unrelated = await runPinnedOpenspec(version, ['list', '--json'], project, env)
      expect(unrelated.exitCode, unrelated.stdout + '\n' + unrelated.stderr).toBe(0)

      // (b) A valid block, asked about a hook upstream does not define.
      await writeFile(join(project, 'openspec', 'config.yaml'), VALID_LIFECYCLE_CONFIG)
      const unknownHook = await runPinnedOpenspec(
        version,
        ['lifecycle', 'actions', '--at', 'not.a.hook', '--json'],
        project,
        env
      )
      expect(unknownHook.exitCode, unknownHook.stdout + '\n' + unknownHook.stderr).toBe(1)
      const unknownDocument = parsePinnedJson(unknownHook, (payload) =>
        CliLifecycleActionsResultSchema.parse(payload)
      )
      expect(isCliLifecycleActions(unknownDocument)).toBe(false)
      expect(unknownDocument).toMatchObject({
        hook: 'not.a.hook',
        status: [{ code: CliLifecycleFailureCodes.invalidHook }],
      })
    }, 120_000)
  }
})

function rootOrThrow(root: string | null): string {
  if (!root) throw new Error('fixture root was not created')
  return root
}

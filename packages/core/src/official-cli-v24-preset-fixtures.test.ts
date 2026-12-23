/**
 * Orthogonal intents (updated 2026-12-23 Asia/Shanghai):
 * 1. Prove the pinned 2.4.2 executable emits the linked-preset lifecycle evidence our schema
 *    decodes, in both shapes (`hooks` list and `--at` actions), from a local preset collection
 *    with no git and no network.
 * 2. Prove a preset-linked change is created with preset-only metadata, and that `status --json` /
 *    `instructions apply --json` report the preset's schema name beside the preset.
 * 3. Prove the line's own floor release (2.4.0) emits `asks` but NOT `globalSkills`, so the
 *    projection never reads an absent machine-wide section on a 2.4.0 session as "no write".
 *
 * Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 */
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  expectFloorVersion,
  expectPinnedJsonDiscipline,
  expectPinnedVersion,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runFloorOpenspec,
  runPinnedOpenspec,
} from './__tests__/official-cli-v24-fixtures.js'
import { CliLifecycleActionsSchema, CliUpdatePlanSchema } from './cli-contracts/workflow.js'

const PINNED = '2.4.2' as const
const SPEC_DRIVEN_SCHEMA = resolve(
  import.meta.dirname,
  '../../../references/openspec/schemas/spec-driven/schema.yaml'
)

describe('pinned OpenSpec 2.4 preset and floor fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  /**
   * A local preset collection: a `presets/<name>.yaml` file plus the schema it names. Local paths
   * need no git and no network, which is what keeps this fixture honest about failure modes.
   */
  async function createPresetCollection(root: string): Promise<string> {
    const collection = join(root, 'preset-collection')
    await mkdir(join(collection, 'presets'), { recursive: true })
    await mkdir(join(collection, 'schemas', 'team-flow'), { recursive: true })
    await cp(SPEC_DRIVEN_SCHEMA, join(collection, 'schemas', 'team-flow', 'schema.yaml'))
    const schemaPath = join(collection, 'schemas', 'team-flow', 'schema.yaml')
    const schema = (await readFile(schemaPath, 'utf8')).replace(
      /^name: spec-driven$/m,
      'name: team-flow'
    )
    await writeFile(schemaPath, schema)
    await writeFile(
      join(collection, 'presets', 'team.yaml'),
      [
        'schema: team-flow',
        'lifecycle:',
        '  triggers:',
        '    - on: change.apply.before',
        '      action: lint',
        '      mode: suggest',
        '  actions:',
        '    lint:',
        '      title: Run lint',
        '      instructions: Run the project linter before editing code.',
        '',
      ].join('\n')
    )
    return collection
  }

  it('decodes the linked preset lifecycle evidence in both shapes', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-preset-lifecycle')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })
    const collection = await createPresetCollection(fixtureRoot)

    await expectPinnedVersion(PINNED, project, env)
    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', '--tools=none', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    const linked = await runPinnedOpenspec(
      PINNED,
      ['preset', 'add', 'team', collection],
      project,
      env
    )
    expect(linked.exitCode, linked.stdout + '\n' + linked.stderr).toBe(0)

    // Project-level shape: `presets[{name, hooks[{hook, actions}]}]` beside the project's `hooks`.
    const listed = await runPinnedOpenspec(PINNED, ['lifecycle', 'actions', '--json'], project, env)
    expect(listed.exitCode, listed.stdout + '\n' + listed.stderr).toBe(0)
    expectPinnedJsonDiscipline(listed)
    const list = CliLifecycleActionsSchema.parse(JSON.parse(listed.stdout))
    expect(list.hooks).toEqual([])
    expect(list.presets).toEqual([
      {
        name: 'team',
        hooks: [
          {
            hook: 'change.apply.before',
            actions: [
              {
                id: 'lint',
                mode: 'suggest',
                title: 'Run lint',
                instructions: 'Run the project linter before editing code.',
              },
            ],
          },
        ],
      },
    ])

    // The `--at` shape carries per-preset action lists instead of per-hook lists.
    const atHook = await runPinnedOpenspec(
      PINNED,
      ['lifecycle', 'actions', '--at', 'change.apply.before', '--json'],
      project,
      env
    )
    expect(atHook.exitCode, atHook.stdout + '\n' + atHook.stderr).toBe(0)
    const hookPayload = JSON.parse(atHook.stdout) as Record<string, unknown>
    expect(hookPayload).toMatchObject({
      hook: 'change.apply.before',
      actions: [],
      presets: [{ name: 'team', actions: [expect.objectContaining({ id: 'lint' })] }],
    })
  }, 120_000)

  it('creates a preset-linked change and reports the preset beside its schema', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-preset-change')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })
    const collection = await createPresetCollection(fixtureRoot)

    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', '--tools=none', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    const linked = await runPinnedOpenspec(
      PINNED,
      ['preset', 'add', 'team', collection],
      project,
      env
    )
    expect(linked.exitCode, linked.stdout + '\n' + linked.stderr).toBe(0)

    const created = await runPinnedOpenspec(PINNED, ['new', 'change', 'preset-demo'], project, env)
    expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)

    // Preset-only metadata: no `schema:` key at all.
    const metadata = await readFile(
      join(project, 'openspec', 'changes', 'preset-demo', '.openspec.yaml'),
      'utf8'
    )
    expect(metadata).toMatch(/^preset: team$/m)
    expect(metadata).not.toMatch(/^schema:/m)

    // The payload reports the preset's schema name beside the preset, which is why our decoder
    // keeps both members instead of treating the preset name as the schema name.
    const status = await runPinnedOpenspec(
      PINNED,
      ['status', '--change', 'preset-demo', '--json'],
      project,
      env
    )
    expect(status.exitCode, status.stdout + '\n' + status.stderr).toBe(0)
    expectPinnedJsonDiscipline(status)
    const statusPayload = JSON.parse(status.stdout) as Record<string, unknown>
    expect(statusPayload.preset).toBe('team')
    expect(statusPayload.schemaName).toBe('team-flow')

    const apply = await runPinnedOpenspec(
      PINNED,
      ['instructions', 'apply', '--change', 'preset-demo', '--json'],
      project,
      env
    )
    expect(apply.exitCode, apply.stdout + '\n' + apply.stderr).toBe(0)
    const applyPayload = JSON.parse(apply.stdout) as Record<string, unknown>
    expect(applyPayload.preset).toBe('team')
    expect(applyPayload.schemaName).toBe('team-flow')
  }, 120_000)

  it('emits asks but no globalSkills on the 2.4.0 floor release', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-floor-plan')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    await expectFloorVersion(project, env)
    const initialized = await runFloorOpenspec(
      ['init', project, '--tools=claude', '--scope=global', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    // A machine-wide edit that the pinned executable detects (introduced by 2.4.1) and 2.4.0 cannot look for.
    const skill = join(env.HOME ?? '', '.agents', 'skills', 'openspec-propose', 'SKILL.md')
    await writeFile(skill, `${await readFile(skill, 'utf8')}\nmanual edit\n`)

    const planned = await runFloorOpenspec(['update', '--dry-run', '--json'], project, env)
    expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
    const raw = JSON.parse(planned.stdout) as Record<string, unknown>
    // 2.4.0 has `asks`; it has no `globalSkills` at all — verified against
    // `git show v2.4.0:src/core/update-plan.ts`, which has no such member.
    expect(Object.hasOwn(raw, 'asks')).toBe(true)
    expect(typeof raw.asks).toBe('boolean')
    expect(Object.hasOwn(raw, 'globalSkills')).toBe(false)
    const plan = CliUpdatePlanSchema.parse(raw)
    expect(plan.asks).toBe(false)
    expect(plan).not.toHaveProperty('globalSkills')
  }, 120_000)

  it('detects the edited global skill and reports globalSkills on 2.4.2', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-241-plan-globals')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    await expectPinnedVersion(PINNED, project, env)
    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', project, '--tools=claude', '--scope=global', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    const skill = join(env.HOME ?? '', '.agents', 'skills', 'openspec-propose', 'SKILL.md')
    await writeFile(skill, `${await readFile(skill, 'utf8')}\nmanual edit\n`)

    const planned = await runPinnedOpenspec(PINNED, ['update', '--dry-run', '--json'], project, env)
    expect(planned.exitCode, planned.stdout + '\n' + planned.stderr).toBe(0)
    expectPinnedJsonDiscipline(planned)
    const plan = CliUpdatePlanSchema.parse(JSON.parse(planned.stdout))
    // Introduced in the 2.4.1 patch; the pinned 2.4.2 executable detects edits while 2.4.0 cannot.
    expect(plan.asks).toBe(true)
    expect(plan.globalSkills?.changes.length).toBeGreaterThan(0)
    expect(plan.globalSkills?.changes.some((change) => change.edit === 'edited')).toBe(true)
  }, 120_000)

  it('writes skillsScope: project on 2.4.2 and not on the 2.4.0 floor', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-24-skills-scope')
    const env = pinnedFixtureEnv(fixtureRoot)
    const projectA = join(fixtureRoot, 'project-a')
    const projectB = join(fixtureRoot, 'project-b')
    await mkdir(projectA, { recursive: true })
    await mkdir(projectB, { recursive: true })

    const onFloor = await runFloorOpenspec(
      ['init', projectA, '--tools=claude', '--scope=project', '--no-animation'],
      projectA,
      env
    )
    expect(onFloor.exitCode, onFloor.stdout + '\n' + onFloor.stderr).toBe(0)
    const pinned = await runPinnedOpenspec(
      PINNED,
      ['init', projectB, '--tools=claude', '--scope=project', '--no-animation'],
      projectB,
      env
    )
    expect(pinned.exitCode, pinned.stdout + '\n' + pinned.stderr).toBe(0)

    const floorConfig = await readFile(join(projectA, 'openspec', 'config.yaml'), 'utf8')
    const pinnedConfig = await readFile(join(projectB, 'openspec', 'config.yaml'), 'utf8')
    // Introduced by the 2.4.1 patch; the 2.4.0 floor does not persist the choice.
    expect(floorConfig).not.toMatch(/skillsScope/)
    expect(pinnedConfig).toMatch(/^skillsScope: project$/m)
  }, 120_000)
})

/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the pinned 2.5.0 executable emits the linked-preset lifecycle evidence our schema
 *    decodes, in both shapes (`hooks` list and `--at` actions), from a local preset collection
 *    with no git and no network.
 * 2. Prove a preset-linked change is created with preset-only metadata, and that `status --json` /
 *    `instructions apply --json` report the preset's schema name beside the preset.
 *
 * Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  expectPinnedJsonDiscipline,
  expectPinnedVersion,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
} from './__tests__/official-cli-v25-fixtures.js'
import { CliLifecycleActionsSchema, CliUpdatePlanSchema } from './cli-contracts/workflow.js'

const PINNED = '2.5.0' as const
const SPEC_DRIVEN_SCHEMA = resolve(
  import.meta.dirname,
  '../../../references/openspec/schemas/spec-driven/schema.yaml'
)

describe('pinned OpenSpec 2.5 preset fixtures', () => {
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

  it('detects the edited global skill and reports globalSkills on 2.5.0', async () => {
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
    // Global-skill edit detection was introduced in 2.4.1; the pinned 2.5.0 executable keeps
    // reporting edited globalSkills rows (the 2.4.0 floor could not look for them, retired).
    expect(plan.asks).toBe(true)
    expect(plan.globalSkills?.changes.length).toBeGreaterThan(0)
    expect(plan.globalSkills?.changes.some((change) => change.edit === 'edited')).toBe(true)
  }, 120_000)

  it('reports single-line malformed flow/JSON preset metadata as preset_unreadable and plain invalid YAML as change_error', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-25-preset-unreadable')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    await expectPinnedVersion(PINNED, project, env)
    const initialized = await runPinnedOpenspec(
      PINNED,
      ['init', '--tools=none', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

    for (const [changeId, metadata, expectedCode] of [
      ['flow-preset', '{preset: strict-tdd, goal: [\n', 'preset_unreadable'],
      ['json-preset', '{"preset": "strict-tdd", "goal": [\n', 'preset_unreadable'],
      ['plain-invalid', 'schema: spec-driven\ngoal: [\n', 'change_error'],
    ] as const) {
      const created = await runPinnedOpenspec(PINNED, ['new', 'change', changeId], project, env)
      expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
      await writeFile(join(project, 'openspec', 'changes', changeId, '.openspec.yaml'), metadata)
      const status = await runPinnedOpenspec(
        PINNED,
        ['status', '--change', changeId, '--json'],
        project,
        env
      )
      expect(status.exitCode).not.toBe(0)
      const payload = JSON.parse(status.stdout) as { status?: Array<{ code?: string }> }
      expect(payload.status?.[0]?.code, changeId).toBe(expectedCode)
    }
  }, 120_000)
})

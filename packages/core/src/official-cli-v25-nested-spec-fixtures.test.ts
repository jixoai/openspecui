/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Execute the pinned OpenSpec 2.5.0 CLI against a recursive owned Spec identity.
 * 2. Prove list and show preserve every identity segment and requirement content on
 *    the admitted 2.4 single-series window, including the 1.14 requirement/scenario name
 *    members on the nested show payload.
 * 3. Carry over the admitted-line nested Spec contract proven for 1.10-1.13.
 *
 * Original request (2026-10-25): "开工"
 *   — target-openspec-cli-15-line Slice 3 moved this suite to the v15 line (pinned
 *   1.15.0 executable through the openspec-cli-115 alias); the v14-era intents above
 *   are retained verbatim.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates this suite to the v16 line: imports and
 *   identity literals move to the pinned 1.16.1 executable (openspec-cli-116 / v16
 *   helper); the historical v14/v15-era intents above are retained verbatim.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-08-01): adapt OpenSpec 1.7 nested Spec ids such as `platform/auth`.
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11"
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; identity literals rotate, no projection change.
 * 2026-12-07 (target/openspec-cli-2): matrix rotation only — the file now runs the
 *   pinned 2.5.0 executable through the v23 helper (v17 identifiers retired). Recursive
 *   Spec identity plus `name` members answer identically on 2.3.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { mkdir, writeFile } from 'node:fs/promises'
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
} from './__tests__/official-cli-v25-fixtures.js'
import { CliShowSpecSchema, CliSpecListSchema } from './cli-contracts/workflow.js'

describe('pinned OpenSpec 2.5 nested Spec fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`lists and shows platform/auth as one complete Spec identity on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-nested-spec`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(join(project, 'openspec', 'specs', 'platform', 'auth'), { recursive: true })
      await writeFile(
        join(project, 'openspec', 'specs', 'platform', 'auth', 'spec.md'),
        [
          '## Purpose',
          'Define nested platform authentication behavior.',
          '',
          '## Requirements',
          '',
          '### Requirement: Nested authentication',
          'The platform SHALL preserve recursive Spec identity.',
          '',
          '#### Scenario: Show nested Spec',
          '- **WHEN** the nested Spec is listed and shown',
          '- **THEN** every identity segment is preserved',
          '',
        ].join('\n')
      )

      await expectPinnedVersion(version, project, env)

      // The admitted line tolerates the pre-existing specs tree; the non-empty directory
      // gains no anchor and the nested identity stays exactly one Spec.
      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      const listResult = await runPinnedOpenspec(
        version,
        ['list', '--specs', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(listResult)
      const listed = parsePinnedSuccessJson(listResult, (payload) =>
        CliSpecListSchema.parse(payload)
      )
      expect(listed.specs).toEqual([{ id: 'platform/auth', requirementCount: 1 }])

      const showResult = await runPinnedOpenspec(
        version,
        ['show', 'platform/auth', '--type', 'spec', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(showResult)
      const shown = parsePinnedSuccessJson(showResult, (payload) =>
        CliShowSpecSchema.parse(payload)
      )
      expect(shown).toMatchObject({
        id: 'platform/auth',
        requirementCount: 1,
        requirements: [
          {
            // 1.14 name members: the nested identity carries them like any other
            // Spec, requirement and scenario alike.
            name: 'Nested authentication',
            text: 'The platform SHALL preserve recursive Spec identity.',
            scenarios: [
              {
                name: 'Show nested Spec',
                rawText:
                  '- **WHEN** the nested Spec is listed and shown\n- **THEN** every identity segment is preserved',
              },
            ],
          },
        ],
      })
    }, 60_000)
  }
})

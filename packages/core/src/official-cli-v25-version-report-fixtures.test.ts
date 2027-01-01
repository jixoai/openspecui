/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Execute the pinned OpenSpec 2.5.0 `openspec version --json` command (new in
 *    1.14) against the isolated fixture environment: the typed envelope decodes with
 *    `schemaVersion: 1`, the running `version`, and the resolved `install` facts.
 * 2. Prove the no-probe default: without `--check` the `update` member stays absent
 *    (never null, never a synthesized offline status) — the registry probe is opt-in
 *    and this suite never performs network access, per
 *    `references/openspec-1.14.0-report.md` section 1.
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
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; identity literals rotate, no projection change.
 * 2026-12-07 (target/openspec-cli-2): matrix rotation only — the file now runs the
 *   pinned 2.5.0 executable through the v23 helper (v17 identifiers retired). The
 *   schemaVersion-1 install envelope is unchanged on 2.3.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { mkdir } from 'node:fs/promises'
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
import { CliVersionSchema } from './cli-contracts/workflow.js'

describe('pinned OpenSpec 2.5 version report fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`reports the install envelope without the check-gated update member on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-version-report`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)

      const result = await runPinnedOpenspec(version, ['version', '--json'], project, env)
      expectPinnedJsonDiscipline(result)
      const report = parsePinnedSuccessJson(result, (payload) => CliVersionSchema.parse(payload))

      // The envelope names its schema version and the running executable line.
      expect(report.schemaVersion).toBe(1)
      expect(report.version).toBe(version)
      // The resolved install location is a real absolute path of the running
      // executable's package; packageManager/scope stay nullable install facts
      // (an unresolvable install reports all-null upstream, never a guess).
      expect(report.install.location).toBeTruthy()
      expect(report.install.location).toMatch(/@fission-ai[/\\]openspec/)
      // The registry probe is opt-in: without `--check` the update member is
      // absent (conditionally spread upstream), never null or synthesized.
      expect(report.update).toBeUndefined()
      expect('update' in report).toBe(false)
    }, 60_000)
  }
})

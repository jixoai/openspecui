/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Execute the pinned OpenSpec 2.5.0 `status --all --json` batch envelope against a
 *    real fixture project: healthy-entry field parity, in-place failure entries, and
 *    the empty-set message shape.
 * 2. Prove partial failure keeps stdout one complete valid JSON document while the
 *    process exits 1 (decoding must never consult the exit code).
 * 3. Carry over the admitted-line batch status contract proven for 1.11-1.13 onto the
 *    admitted 2.5 single-series window. The below-admitted boundary control is
 *    `openspec-cli-24` (2.4.2) in `official-cli-v24-boundary-fixtures.test.ts`; 1.13.2 is
 *    historical provenance only and is not retained in the v25 matrix.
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
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11"
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; identity literals rotate, no projection change.
 * 2026-12-07 (target/openspec-cli-2): matrix rotation only — the file now runs the
 *   pinned 2.4.1 executable through the v23 helper (v17 identifiers retired). The batch
 *   status envelope is unchanged on 2.3, so no expectation changed.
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
  parsePinnedJson,
  parsePinnedSuccessJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
  type PinnedOpenspecV25Version,
} from './__tests__/official-cli-v25-fixtures.js'
import {
  CliBatchStatusSchema,
  isCliBatchStatusEntryFailure,
  isCliBatchStatusRootSelectionFailure,
} from './cli-contracts/batch-status.js'
import { CliWorkflowStatusSuccessSchema } from './cli-contracts/workflow.js'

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

describe('pinned OpenSpec 2.5 batch status fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`returns healthy entries with single-change Status fields and one envelope root on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-batch-healthy`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      await initProject(version, project, env)

      const created = await runPinnedOpenspec(
        version,
        ['new', 'change', 'batch-healthy'],
        project,
        env
      )
      expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)

      const batchResult = await runPinnedOpenspec(
        version,
        ['status', '--all', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(batchResult)
      const batch = parsePinnedSuccessJson(batchResult, (payload) =>
        CliBatchStatusSchema.parse(payload)
      )

      const singleResult = await runPinnedOpenspec(
        version,
        ['status', '--change', 'batch-healthy', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(singleResult)
      const single = parsePinnedSuccessJson(singleResult, (payload) =>
        CliWorkflowStatusSuccessSchema.parse(payload)
      )

      expect(batch.changes).toHaveLength(1)
      const entry = batch.changes[0]
      expect(isCliBatchStatusEntryFailure(entry)).toBe(false)
      if (isCliBatchStatusEntryFailure(entry)) return
      expect(entry.changeName).toBe('batch-healthy')
      // A healthy entry is exactly the single-change Status payload minus its own root;
      // the envelope owns the single root fact for the whole batch.
      const { root: singleRoot, ...singleFields } = single
      expect(entry).toEqual(singleFields)
      expect(batch.root).toEqual(singleRoot)
      expect(isCliBatchStatusRootSelectionFailure(batch)).toBe(false)
      expect(batch.message).toBeUndefined()
    }, 60_000)

    it(`keeps a failed change as an in-place entry while stdout stays one valid document on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-batch-failure`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)

      for (const changeName of ['broken-one', 'healthy-one']) {
        const created = await runPinnedOpenspec(
          version,
          ['new', 'change', changeName],
          project,
          env
        )
        expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
      }
      // An unloadable change (unknown schema) produces the failure sum type; an empty or
      // incomplete change directory would still load as a healthy entry and is not this case.
      await writeFile(
        join(project, 'openspec', 'changes', 'broken-one', '.openspec.yaml'),
        'schema: no-such-schema\n'
      )

      const result = await runPinnedOpenspec(version, ['status', '--all', '--json'], project, env)
      // Partial failure exits 1 while stdout remains one complete JSON document.
      expect(result.exitCode).toBe(1)
      const batch = parsePinnedJson(result, (payload) => CliBatchStatusSchema.parse(payload))

      const broken = batch.changes.find((entry) => entry.changeName === 'broken-one')
      expect(broken).toBeDefined()
      expect(broken && isCliBatchStatusEntryFailure(broken)).toBe(true)
      if (broken && isCliBatchStatusEntryFailure(broken)) {
        expect(broken.status[0]).toMatchObject({
          severity: 'error',
          code: 'change_error',
        })
        expect(broken.status[0].message).toContain("Unknown schema 'no-such-schema'")
      }
      // The healthy change stays a complete healthy entry in the same envelope.
      const healthy = batch.changes.find((entry) => entry.changeName === 'healthy-one')
      expect(healthy).toBeDefined()
      expect(healthy && isCliBatchStatusEntryFailure(healthy)).toBe(false)
      expect(batch.root).not.toBeNull()
    }, 60_000)

    it(`reports the empty active set through the message key with exit 0 on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-batch-empty`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)

      const result = await runPinnedOpenspec(version, ['status', '--all', '--json'], project, env)
      expectPinnedJsonDiscipline(result)
      const batch = parsePinnedSuccessJson(result, (payload) => CliBatchStatusSchema.parse(payload))
      expect(batch.changes).toEqual([])
      expect(batch.message).toBe('No active changes.')
      expect(batch.root).not.toBeNull()
      expect(isCliBatchStatusRootSelectionFailure(batch)).toBe(false)
    }, 60_000)
  }
})

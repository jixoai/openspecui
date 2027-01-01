/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the Kernel forwards the selected Root's Store selector to schemas on the
 *    admitted OpenSpec line (the v25 single-series window: 2.5 resolves schemas
 *    through the selected Root).
 * 2. Drive the proof through the production OpsxKernel path with the pinned executable.
 *
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): rotate the admitted-line proof from the retired 1.12.0
 * executable to 1.13.0 — the Batch A window rotation left this suite driving a
 * below-admitted line whose kernel capability gates no longer forward the selector.
 * Original request (2026-09-17): "Openspec 1.13.1 释放了…" — in-window patch rotation moved the
 * local PINNED_BINS key to 1.13.1; the stale key made `PINNED_BINS[version]` undefined and crashed
 * `writeConfig` on `undefined.trim()`, caught by `test:ci` (the file was in no typecheck lane —
 * it is now registered in tsconfig.workflow-contract-tests.json per the typed-test-evidence law).
 * Original request (2026-09-26): "Openspec 1.13.2 释放了…" — in-window patch rotation moved the
 * local PINNED_BINS key to 1.13.2 together with the v13 helper's pinned constant.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 *   — window rotation moves the admitted-line proof to the 1.14.0 executable together
 *   with the v14 helper (target-openspec-cli-114-line Slice 5).
 * Original request (2026-10-06): "官方发布了 v1.14.1，请按照规范更新跟进这个版本"
 *   — in-window patch rotation moves the local PINNED_BINS key to 1.14.1 together
 *   with the v14 helper's pinned constant.
 * Original request (2026-10-16): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — in-window patch rotation moves the local PINNED_BINS key to 1.14.2 together
 *   with the v14 helper's pinned constant.
 * Original request (2026-10-24): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — in-window patch rotation moves the local PINNED_BINS key to 1.14.3 together
 *   with the v14 helper's pinned constant.
 * Original request (2026-10-25): "开工"
 *   — target-openspec-cli-15-line Slice 3 moves this 14th helper consumer to the v15
 *   line: imports and the local PINNED_BINS key rotate to the pinned 1.15.0
 *   executable (openspec-cli-115) through the v15 helper; the 1.14.3 bin stays with
 *   the boundary suite.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates this helper consumer to the v16 line:
 *   imports, the local PINNED_BINS key and its version type move to the pinned 1.16.0
 *   executable (openspec-cli-116) through the v16 helper; the 1.15.0 bin stays with the
 *   boundary suite.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): this helper consumer rotates to the v17 line —
 *   imports, the local PINNED_BINS key and its version type move to the pinned 1.17.0
 *   executable (openspec-cli-117) through the v17 helper; the 1.16.1 bin stays with the
 *   boundary suite.
 * 2026-12-07 (target/openspec-cli-2): rotates to the admitted 2.3 line (`openspec-cli-2`);
 *   the 2.3 helper is retained only for the below-admitted boundary suite.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to
 *   2.4.2; the local PINNED_BINS key rotates with the v24 helper, no projection change.
 * 2027-01-01 (update-openspec-cli-25): the local PINNED_BINS key rotates to the pinned 2.5.0
 *   executable (openspec-cli-25) with the v25 helper; no projection change.
 */
import { mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  PINNED_OPENSPEC_V25_VERSIONS,
  createPinnedFixtureRoot,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
  type PinnedOpenspecV25Version,
} from './__tests__/official-cli-v25-fixtures.js'
import { cleanupTempDir } from './__tests__/test-utils.js'
import { CliExecutor } from './cli-executor.js'
import { CliProjectionCommandError } from './cli-projection.js'
import { ConfigManager } from './config.js'
import { OpsxKernel } from './opsx-kernel.js'
import { RuntimeInvalidationIndex } from './runtime-invalidation.js'

const PINNED_BINS = {
  '2.5.0': resolve(import.meta.dirname, '../node_modules/openspec-cli-25/bin/openspec.js'),
} satisfies Record<PinnedOpenspecV25Version, string>

const tempDirs: string[] = []

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map(cleanupTempDir))
})

describe('OpsxKernel schemas selected-Root forwarding', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`forwards the Store selector to schemas on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `kernel-schemas-root-${version.replace(/\./g, '')}`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      // A valid initialized root keeps plain `schemas --json` successful, so only the
      // forwarded ghost-store selector can produce a selected-Root failure.
      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      const config = new ConfigManager(project)
      await config.writeConfig({
        cli: { command: process.execPath, args: [PINNED_BINS[version]] },
      })
      const executor = new CliExecutor(config, project)
      const kernel = new OpsxKernel(project, executor, new RuntimeInvalidationIndex(), {
        store: 'ghost',
      })
      const schemasSpy = vi.spyOn(executor.contracts, 'schemas')

      try {
        // The admitted line resolves schemas through the selected Root: the ghost store
        // must surface as the selected Root's typed failure evidence, not as a fallback
        // catalog.
        const attempt = await kernel.readConfigBundleProjection().catch((error) => error)
        expect(attempt).toBeInstanceOf(CliProjectionCommandError)
        // The diagnostic code depends on registry state (unknown_store once any store
        // registration exists, no_registered_stores otherwise); both are the selected
        // Root's own failure, and neither is a successful catalog.
        expect(attempt.cliEvidence.diagnostics[0]).toMatchObject({
          severity: 'error',
          code: expect.stringMatching(/^(unknown_store|no_registered_stores)$/),
        })
        // Eager-JSON resolution settles before the process's natural exit, so the live
        // evidence honestly reports the exit code as unknown (null, macOS timing) or the
        // CLI's real failure exit (1, Linux timing) — never a fabricated 0.
        expect(attempt.cliEvidence.exitCode === null || attempt.cliEvidence.exitCode !== 0).toBe(
          true
        )
        expect(schemasSpy).toHaveBeenCalledWith({ store: 'ghost' })
      } finally {
        kernel.dispose()
      }
    }, 120_000)
  }
})

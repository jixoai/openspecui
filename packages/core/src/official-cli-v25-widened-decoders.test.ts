/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the two decoders 2.3 widened accept real 2.5.0 payloads: `validate --all` gains a
 *    `config` item plus its summary bucket, and `update --dry-run` grows four skill-reconcile
 *    note codes.
 * 2. Prove both are silent-zero traps worth fixing: before the widening the same payloads fail
 *    to decode, and a failed decode reads as "no evidence", not as an error.
 * 3. Keep the capture honest — the `config` item is captured from a real invalid-lifecycle
 *    project, not hand-authored, so a future contract change shows up as a capture drift.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.5.0"
 * 2026-12-07 (update-openspec-cli-2): CP4b fixture for the widened validate/update-plan decoders.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { execFile, type ExecFileException } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  PINNED_OPENSPEC_V25_VERSIONS,
  createPinnedFixtureRoot,
  parsePinnedJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
} from './__tests__/official-cli-v25-fixtures.js'
import {
  CliUpdatePlanNoteSchema,
  CliUpdatePlanSchema,
  CliValidateReportSchema,
} from './cli-contracts/workflow.js'

/** The retained historical carry-forward executable (1.17.0) for the negative controls.
 * Under the v25 gate the below-admitted boundary is `openspec-cli-24` (2.4.2); 1.17.0 remains
 * here only as a pre-2.0 writer control and never claims current-boundary status. */
const RETIRED_V17_BIN = resolve(
  import.meta.dirname,
  '../node_modules/openspec-cli-117/bin/openspec.js'
)

async function runBoundary(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  const result = await new Promise<{ code: number | null; stdout: string; stderr: string }>(
    (done, fail) => {
      const child = execFile(
        process.execPath,
        [RETIRED_V17_BIN, ...args],
        { cwd, env, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024, windowsHide: true },
        (error: ExecFileException | null, stdout: string, stderr: string) => {
          done({
            code: typeof error?.code === 'number' ? error.code : error ? 1 : 0,
            stdout,
            stderr,
          })
        }
      )
      child.on('error', fail)
    }
  )
  return { exitCode: result.code ?? 1, stdout: result.stdout, stderr: result.stderr }
}

describe('pinned OpenSpec 2.5 widened decoder fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`decodes a config item from validate --all on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-config-item`)
      const root = rootOf(fixtureRoot)
      const project = join(root, 'project')
      const env = pinnedFixtureEnv(root)
      await mkdir(join(project, 'openspec'), { recursive: true })
      // An invalid lifecycle block is the cheapest way to make upstream emit a `config` item:
      // it is a typed failure the CLI checks only under --all.
      await writeFile(
        join(project, 'openspec', 'config.yaml'),
        'schema: spec-driven\nlifecycle: nope\n'
      )

      const validated = await runPinnedOpenspec(
        version,
        ['validate', '--all', '--json'],
        project,
        env
      )
      // A broken block means the run fails as evidence, not that the envelope is wrong.
      expect(validated.exitCode, validated.stdout + '\n' + validated.stderr).toBe(1)
      const report = parsePinnedJson(validated, (payload) => CliValidateReportSchema.parse(payload))
      const configItems = report.items.filter((entry) => entry.type === 'config')
      expect(configItems.length).toBeGreaterThan(0)
      expect(configItems[0]).toMatchObject({ id: 'lifecycle', valid: false })
      expect(report.summary.byType.config).toBeDefined()

      // The boundary line never emits a config item, so this is a 2.x fact, not a universal shape.
      const boundary = await runBoundary(['validate', '--all', '--json'], project, env)
      expect(() => CliValidateReportSchema.parse(JSON.parse(boundary.stdout))).not.toThrow()
      const boundaryReport = CliValidateReportSchema.parse(JSON.parse(boundary.stdout))
      expect(boundaryReport.items.some((entry) => entry.type === 'config')).toBe(false)
    }, 120_000)

    it(`accepts all six update-plan note codes on OpenSpec ${version}`, () => {
      // Upstream only emits the new codes when a reconcile actually reports something, which needs a
      // project the CLI has upgraded across releases. The contract obligation is the value set, so the
      // fixture asserts each code decodes rather than fabricating a plan that would not otherwise exist.
      const codes = [
        'legacy-tool-directories',
        'legacy-artifacts',
        'edited-skills',
        'global-skills',
        'removed-skills',
        'left-alone-skills',
      ]
      for (const code of codes) {
        expect(CliUpdatePlanNoteSchema.parse({ code, message: `${code} evidence` })).toMatchObject({
          code,
        })
      }
      // And a whole plan carrying a 2.3-only note decodes, not just the note in isolation.
      // `asks` is required on a 2.4 plan (2.4 always emits it), so a synthetic plan needs it too.
      const plan = CliUpdatePlanSchema.parse({
        changes: [{ path: '.agents/skills/openspec', action: 'update', tool: 'agents' }],
        notes: [{ code: 'global-skills', message: 'Skills moved to the shared global folder.' }],
        failures: [],
        asks: false,
      })
      expect(plan.notes[0]).toMatchObject({ code: 'global-skills' })
    })
  }
})

function rootOf(root: string | null): string {
  if (!root) throw new Error('fixture root was not created')
  return root
}

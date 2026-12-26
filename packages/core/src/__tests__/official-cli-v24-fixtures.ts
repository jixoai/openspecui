/**
 * Orthogonal intents (updated 2026-12-23 Asia/Shanghai):
 * 1. Run the pinned OpenSpec 2.4.2 npm executable for the v24 fixture matrix, plus the 2.4.0
 *    floor executable that proves which members the line's own first release does not emit.
 * 2. Share one isolated fixture environment and hidden-console runner across fixture files.
 * 3. Keep fixture identity explicit so a passing matrix always names its executable line.
 * 4. Assert the 2.4 JSON stream discipline.
 *
 * Original request (2026-10-25): "开工"
 *   — window rotation moves the pinned positive-line executable from 1.14.3 (c794978f)
 *   to the released v1.15.0 tag (8e0288df) inside the new `>=1.15.0 <1.16.0` window;
 *   the v14 helper (1.14.3) is kept solely as the boundary service for the retired line.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — window rotation moves the pinned positive-line executable from 1.15.0 (8e0288df)
 *   to the released v1.16.0 tag (27c05157) inside the new `>=1.16.0 <1.17.0` window;
 *   the v14 helper retires with its 1.14.3 boundary role, and the kept
 *   `openspec-cli-115` executable becomes the boundary service for the retired v15 line.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned positive-line executable
 *   from 1.16.1 (0fa4a970) to the released v1.17.0 tag (579fcac5) inside the new
 *   `>=1.17.0 <1.18.0` window; the v16 helper retires with its boundary role, and the
 *   kept `openspec-cli-116` executable (1.16.1) becomes the below-admitted boundary.
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 *   — the v23 line pin: `openspec-cli-2` (2.3.0) is the positive executable and the kept
 *   `openspec-cli-117` (1.17.0) becomes the below-admitted boundary for the `>=2.3.0 <2.4.0`
 *   window. Upstream 2.0 is a breaking release (shared global skills, no command generation,
 *   delivery retired), so the matrix rotates identity and the model work lands separately.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to
 *   v2.4.2 (4f28a56a) inside the unchanged `>=2.4.0 <2.5.0` window; identity literals rotate,
 *   no projection change.
 */
import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect } from 'vitest'

/** OpenSpec CLI line admitted by the OpenSpecUI 24 compatibility law (single-series window). */
export const PINNED_OPENSPEC_V24_VERSIONS = ['2.4.2'] as const

/** The line's own floor release: proves which 2.4 members a 2.4.0 executable does NOT emit. */
export const OPENSPEC_V24_FLOOR_VERSION = '2.4.0' as const

export type PinnedOpenspecV24Version = (typeof PINNED_OPENSPEC_V24_VERSIONS)[number]

const PINNED_V24_BINS = {
  '2.4.2': resolve(import.meta.dirname, '../../node_modules/openspec-cli-24/bin/openspec.js'),
} satisfies Record<PinnedOpenspecV24Version, string>

const FLOOR_V24_BIN = resolve(
  import.meta.dirname,
  '../../node_modules/openspec-cli-240/bin/openspec.js'
)

export interface CliRunResult {
  exitCode: number
  stdout: string
  stderr: string
}

/**
 * Isolated machine fixture environment: no shared HOME, config, data, state, or cache.
 *
 * Both XDG_CONFIG_HOME and XDG_DATA_HOME must stay inside the fixture root: config owns
 * machine-global profile selection and data owns the Store registry/user schemas, so a
 * leaked machine profile would change Agent artifact counts (the isolated default
 * core profile generates 6 skills + 6 commands; wider custom profiles generate more).
 */
export function pinnedFixtureEnv(root: string): NodeJS.ProcessEnv {
  const home = join(root, 'home')
  return {
    ...process.env,
    HOME: home,
    // Windows `os.homedir()` reads USERPROFILE, not HOME: without this the CLI writes its
    // global skills tree and installer lock into the runner's real profile.
    USERPROFILE: home,
    XDG_CONFIG_HOME: join(root, 'config'),
    XDG_DATA_HOME: join(root, 'data'),
    XDG_STATE_HOME: join(root, 'state'),
    XDG_CACHE_HOME: join(root, 'cache'),
    OPEN_SPEC_INTERACTIVE: '0',
    OPENSPEC_TELEMETRY: '0',
    NO_COLOR: '1',
  }
}

/** Execute the 2.4.0 floor executable (same isolation, same discipline). */
export function runFloorOpenspec(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<CliRunResult> {
  return new Promise((complete) => {
    execFile(
      process.execPath,
      [FLOOR_V24_BIN, ...args],
      { cwd, env, maxBuffer: 4 * 1024 * 1024, timeout: 30_000, windowsHide: true },
      (error, stdout, stderr) => {
        complete({
          exitCode: typeof error?.code === 'number' ? error.code : error ? 1 : 0,
          stdout,
          stderr,
        })
      }
    )
  })
}

/** Assert the floor executable really is 2.4.0 before using it as evidence. */
export async function expectFloorVersion(cwd: string, env: NodeJS.ProcessEnv): Promise<void> {
  const result = await runFloorOpenspec(['--version'], cwd, env)
  expect(result.exitCode, result.stdout + '\n' + result.stderr).toBe(0)
  expect(result.stdout.trim()).toBe(OPENSPEC_V24_FLOOR_VERSION)
}

/** Execute one pinned OpenSpec executable with hidden console windows. */
export function runPinnedOpenspec(
  version: PinnedOpenspecV24Version,
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<CliRunResult> {
  return new Promise((complete) => {
    execFile(
      process.execPath,
      [PINNED_V24_BINS[version], ...args],
      { cwd, env, maxBuffer: 4 * 1024 * 1024, timeout: 30_000, windowsHide: true },
      (error, stdout, stderr) => {
        complete({
          exitCode: typeof error?.code === 'number' ? error.code : error ? 1 : 0,
          stdout,
          stderr,
        })
      }
    )
  })
}

/**
 * Assert the executable line identity before any contract assertion uses it.
 *
 * This is the provenance guard: a bins-map entry accidentally pointing at another alias
 * (for example openspec-cli-116) prints a different `--version` string and fails here,
 * so a passing matrix always proves it ran the 2.4.2 line.
 */
export async function expectPinnedVersion(
  version: PinnedOpenspecV24Version,
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<void> {
  const result = await runPinnedOpenspec(version, ['--version'], cwd, env)
  expect(result.exitCode, result.stdout + '\n' + result.stderr).toBe(0)
  expect(result.stdout.trim()).toBe(version)
}

/**
 * Assert the 2.4 JSON stream discipline on one `--json` run.
 *
 * The 2.4 line keeps the discipline proven for admitted lines since the eager-JSON fast
 * path: a JSON invocation must leave stdout as exactly one complete JSON document and
 * stderr free of telemetry/tip noise. This remains fixture evidence for the eager-JSON
 * fast path, which must keep refusing early exit while stderr carries real diagnostics;
 * it does not license ignoring stderr generally.
 */
export function expectPinnedJsonDiscipline(result: CliRunResult): void {
  // A JSON run prints exactly one document on stdout; `schemas --json` success is an
  // array while most commands print an object, so either top-level shape is valid.
  let parsed: unknown
  try {
    parsed = JSON.parse(result.stdout)
  } catch (error) {
    expect.fail(
      `stdout is not one complete JSON document: ${result.stdout.slice(0, 200)}\n${result.stderr}`,
      String(error)
    )
  }
  expect(
    (typeof parsed === 'object' && parsed !== null) || Array.isArray(parsed),
    result.stdout.slice(0, 200)
  ).toBe(true)
  expect(result.stderr, 'JSON runs must not emit telemetry or completion-tip noise').not.toMatch(
    /telemetry|completions|tip/i
  )
}

/** Fixture root that removes itself in afterEach when handed back. */
export async function createPinnedFixtureRoot(label: string): Promise<string> {
  return mkdtemp(join(tmpdir(), `openspecui-${label}-`))
}

/** Remove one fixture root created by {@link createPinnedFixtureRoot}. */
export async function removePinnedFixtureRoot(root: string | null): Promise<void> {
  if (!root) return
  await rm(root, { recursive: true, force: true })
}

/** Parse CLI JSON output through one schema without asserting the exit code. */
export function parsePinnedJson<T>(result: CliRunResult, parse: (payload: unknown) => T): T {
  return parse(JSON.parse(result.stdout))
}

/** Parse successful CLI JSON output through one schema, asserting exit code 0. */
export function parsePinnedSuccessJson<T>(result: CliRunResult, parse: (payload: unknown) => T): T {
  expect(result.exitCode, result.stdout + '\n' + result.stderr).toBe(0)
  return parse(JSON.parse(result.stdout))
}

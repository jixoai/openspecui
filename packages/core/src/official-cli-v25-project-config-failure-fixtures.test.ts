/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the OpenSpec 2.5.0 project-config failure as an executable fact: a broken
 *    `openspec/config.yaml` makes `validate` answer a bare `{ status: [...] }` envelope at a
 *    non-zero exit, for both codes and for the findings transport.
 * 2. Prove a healthy project keeps the ordinary report and findings document shapes, so the
 *    new envelope is a distinct decode branch rather than a reshaped report.
 * 3. Keep the fixture initialized first: without `openspec init` both the pinned 2.5.0 executable
 *    and the retained 1.16.1 carry-forward executable answer the identical
 *    `invalid_store_pointer`, so the uninitialized fixture would not discriminate between the two
 *    lines.
 * 4. Trigger `unreadable_config` with a directory where the config file belongs, not with
 *    POSIX `chmod 000`: Windows has no read bit to deny, so the permission route silently
 *    produces a different branch there. Upstream gates on `existsSync` + `readFileSync`
 *    (`resolveConfigFilePath` / `readConfigParseError`), so an unreadable directory *is* a
 *    read failure on every platform, and the code is chosen by branch rather than errno.
 *
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 4.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; identity literals rotate, no projection change.
 * 2026-12-07 (target/openspec-cli-2): matrix rotation only — the file now runs the
 *   pinned 2.4.1 executable through the v23 helper (v17 identifiers retired). The bare
 *   `{ status: [...] }` config-failure envelope and both codes are unchanged on 2.3.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  PINNED_OPENSPEC_V25_VERSIONS,
  createPinnedFixtureRoot,
  expectPinnedJsonDiscipline,
  expectPinnedVersion,
  parsePinnedJson,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
  type PinnedOpenspecV25Version,
} from './__tests__/official-cli-v25-fixtures.js'
import { CliDiagnosticFailureSchema } from './cli-contracts/common.js'
import { CliValidateFindingsSchema, CliValidateReportSchema } from './cli-contracts/workflow.js'

const BROKEN_YAML = 'schema: [unclosed\n  bad: : :\n'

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

describe('pinned OpenSpec 2.5 project-config failure fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`fails bulk validation with the diagnostic envelope on a broken config on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-config-broken`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      await initProject(version, project, env)
      await writeFile(join(project, 'openspec', 'config.yaml'), BROKEN_YAML)

      const result = await runPinnedOpenspec(version, ['validate', '--all', '--json'], project, env)

      expect(result.exitCode).toBe(1)
      expectPinnedJsonDiscipline(result)
      const payload = JSON.parse(result.stdout) as Record<string, unknown>
      // The whole report shape is absent — this is not "a report with no items".
      expect(Object.keys(payload)).toEqual(['status'])
      expect(CliValidateReportSchema.safeParse(payload).success).toBe(false)

      const envelope = CliDiagnosticFailureSchema.parse(payload)
      expect(envelope.status[0]).toMatchObject({
        severity: 'error',
        code: 'unparseable_config',
      })
      expect(envelope.status[0]?.message).toContain(join(project, 'openspec', 'config.yaml'))
      expect(envelope.status[0]?.fix).toBeTruthy()
    }, 60_000)

    it(`answers the findings transport with the same envelope on a broken config on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-config-broken-findings`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      await writeFile(join(project, 'openspec', 'config.yaml'), BROKEN_YAML)

      const result = await runPinnedOpenspec(
        version,
        ['validate', '--all', '--report', 'findings', '--json'],
        project,
        env
      )

      expect(result.exitCode).toBe(1)
      const payload = JSON.parse(result.stdout) as Record<string, unknown>
      expect(Object.keys(payload)).toEqual(['status'])
      // Never the filtered findings document.
      expect(CliValidateFindingsSchema.safeParse(payload).success).toBe(false)
      expect(CliDiagnosticFailureSchema.parse(payload).status[0]).toMatchObject({
        code: 'unparseable_config',
      })
    }, 60_000)

    it(`reports an unreadable config with its own code on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-config-unreadable`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      const configPath = join(project, 'openspec', 'config.yaml')
      // A directory where the config file belongs: `existsSync` is true and the read fails
      // on every platform, which is exactly the `kind: 'read'` branch.
      await rm(configPath, { force: true })
      await mkdir(configPath)

      const result = await runPinnedOpenspec(version, ['validate', '--json'], project, env)

      expect(result.exitCode).toBe(1)
      const envelope = parsePinnedJson(result, (payload) =>
        CliDiagnosticFailureSchema.parse(payload)
      )
      expect(envelope.status[0]).toMatchObject({ code: 'unreadable_config' })
      expect(envelope.status[0]?.message).toContain(configPath)
    }, 60_000)

    it(`keeps the report and findings shapes on a healthy project on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-config-healthy`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)

      const report = await runPinnedOpenspec(version, ['validate', '--all', '--json'], project, env)
      expectPinnedJsonDiscipline(report)
      const reportPayload = JSON.parse(report.stdout) as Record<string, unknown>
      expect(Object.keys(reportPayload).sort()).toEqual(['items', 'root', 'summary', 'version'])
      expect(CliValidateReportSchema.parse(reportPayload)).toBeTruthy()
      expect(CliDiagnosticFailureSchema.safeParse(reportPayload).success).toBe(false)

      const findings = await runPinnedOpenspec(
        version,
        ['validate', '--all', '--report', 'findings', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(findings)
      const findingsPayload = JSON.parse(findings.stdout) as Record<string, unknown>
      expect(Object.keys(findingsPayload).sort()).toEqual([
        'itemFindings',
        'report',
        'root',
        'summary',
      ])
      expect(CliValidateFindingsSchema.parse(findingsPayload)).toBeTruthy()
    }, 60_000)
  }
  it('keeps CRLF line endings and comments when editing an existing config on 2.5.0', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-25-config-crlf')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(join(project, 'openspec'), { recursive: true })
    // Minimal CRLF config: the pinned fixture shape. On this exact document 2.4.2 normalizes
    // every line to LF while 2.5.0 edits in place and preserves CRLF.
    await writeFile(
      join(project, 'openspec', 'config.yaml'),
      'schema: spec-driven\r\n# header comment\r\ncontext: |\r\n  keep me\r\n# tail\r\n'
    )

    const edited = await runPinnedOpenspec(
      '2.5.0',
      ['schema', 'init', 'my-workflow', '--artifacts', 'proposal,specs,tasks', '--default'],
      project,
      env
    )
    expect(edited.exitCode, edited.stdout + '\n' + edited.stderr).toBe(0)
    const bytes = await readFile(join(project, 'openspec', 'config.yaml'))
    const text = bytes.toString('utf8')
    expect(text).toContain('schema: my-workflow\r\n')
    expect(text).toContain('# header comment\r\n')
    expect(text).toContain('# tail\r\n')
    // Every newline in the file is CRLF: the edited line and every preserved line keep CRLF.
    expect(text.replaceAll('\r\n', '')).not.toContain('\n')
  }, 120_000)

  it('writes skillsScope: project above the config comments on fresh 2.5.0 init', async () => {
    fixtureRoot = await createPinnedFixtureRoot('cli-25-config-skillsscope')
    const project = join(fixtureRoot, 'project')
    const env = pinnedFixtureEnv(fixtureRoot)
    await mkdir(project, { recursive: true })

    const initialized = await runPinnedOpenspec(
      '2.5.0',
      ['init', project, '--tools=claude', '--scope=project', '--no-animation'],
      project,
      env
    )
    expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)
    const config = await readFile(join(project, 'openspec', 'config.yaml'), 'utf8')
    expect(config).toMatch(/^skillsScope: project$/m)
    // Placement fact (identical on 2.4.2): skillsScope is written above the example comments,
    // so it is not a boundary difference.
    expect(config.indexOf('skillsScope: project')).toBeLessThan(config.indexOf('# '))
  }, 120_000)
})

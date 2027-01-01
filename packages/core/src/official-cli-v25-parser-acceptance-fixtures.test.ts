/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove 2.5.0 reads an ATX closing `#` run on section headings — `## Requirements ##` in a main
 *    spec and `## ADDED Requirements ##` in a delta — so the section is recognized and the delta
 *    actually applies to the main spec on archive.
 * 2. Prove the retained historical 1.16.1 carry-forward boundary executable carries the same
 *    acceptance, so the admitted 2.4 line does not regress a behavior an earlier line already
 *    shipped. This is carry-forward evidence, not a new-in-2.4 claim.
 * 3. Prove the orphan scan masks HTML comments, so a commented-out draft is not reported as dropped —
 *    and prove the twin on the historical 1.16.1 boundary, so silence cannot pass for the wrong reason.
 *
 * Original request (2026-11-07): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — update-openspec-cli-1161 Slice 2 (upstream #2205).
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; the
 *   1.15.0 negative controls are replaced by carry-forward proofs on the retained 1.16.1 boundary.
 * 2026-12-07 (target/openspec-cli-2): matrix rotation only — the file now runs the
 *   pinned 2.5.0 executable through the v23 helper, and the carry-forward boundary named in
 *   the intents above is the retained 1.16.1 executable. Closing-run headings, delta
 *   application, and HTML-comment masking all answer identically on 2.3.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import { execFile, type ExecFileException } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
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
  type PinnedOpenspecV25Version,
} from './__tests__/official-cli-v25-fixtures.js'
import {
  CliArchiveSchema,
  CliShowSpecDocumentSchema,
  CliValidateReportSchema,
} from './cli-contracts/workflow.js'

/** The retained historical carry-forward executable (1.16.1) kept through the openspec-cli-116
 * alias. Under the v25 gate the below-admitted boundary is `openspec-cli-24` (2.4.2); this control
 * stays because it proves a behavior an earlier line already shipped is carried forward by 2.4. */
const RETAINED_V16_BIN = resolve(
  import.meta.dirname,
  '../node_modules/openspec-cli-116/bin/openspec.js'
)

async function runBoundary(
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  const result = await new Promise<{ code: number | null; stdout: string; stderr: string }>(
    (done, fail) => {
      const child = execFile(
        process.execPath,
        [RETAINED_V16_BIN, ...args],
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

const SPEC_WITH_CLOSING_RUNS = [
  '## Purpose',
  'Exercise closing heading runs with a sentence long enough to satisfy the brevity check.',
  '',
  '## Requirements ##',
  '',
  '### Requirement: Foo ###',
  'The system SHALL behave.',
  '',
  '#### Scenario: behaves',
  '- **WHEN** something happens',
  '- **THEN** something is true',
  '',
].join('\n')

const DELTA_WITH_CLOSING_RUN_HEADER = [
  '## ADDED Requirements ##',
  '',
  '### Requirement: Closing run delta',
  'The system SHALL work.',
  '',
  '#### Scenario: works',
  '- **WHEN** something happens',
  '- **THEN** something is true',
  '',
].join('\n')

const DELTA_WITH_COMMENTED_DRAFT = [
  '<!--',
  '### Requirement: Commented draft',
  'The system SHALL NOT be projected.',
  '',
  '#### Scenario: never runs',
  '- **WHEN** nothing happens',
  '- **THEN** nothing is true',
  '-->',
  '',
  '## ADDED Requirements',
  '',
  '### Requirement: Real delta',
  'The system SHALL work.',
  '',
  '#### Scenario: works',
  '- **WHEN** something happens',
  '- **THEN** something is true',
  '',
  '## Notes',
  '',
  '### Requirement: Uncommented twin',
  'The system SHALL be reported.',
  '',
  '#### Scenario: reported',
  '- **WHEN** something happens',
  '- **THEN** something is true',
  '',
].join('\n')

async function prepareProject(
  version: PinnedOpenspecV25Version,
  fixtureRoot: string
): Promise<{ project: string; env: NodeJS.ProcessEnv }> {
  const project = join(fixtureRoot, 'project')
  const env = pinnedFixtureEnv(fixtureRoot)
  await mkdir(project, { recursive: true })
  await expectPinnedVersion(version, project, env)
  const init = await runPinnedOpenspec(version, ['init', project, '--tools=none'], project, env)
  expect(init.exitCode, init.stdout + '\n' + init.stderr).toBe(0)
  return { project, env }
}

async function prepareDeltaChange(
  version: PinnedOpenspecV25Version,
  project: string,
  env: NodeJS.ProcessEnv,
  changeId: string,
  delta: string
): Promise<void> {
  const created = await runPinnedOpenspec(version, ['new', 'change', changeId], project, env)
  expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
  const changeDir = join(project, 'openspec', 'changes', changeId)
  await writeFile(
    join(changeDir, 'proposal.md'),
    '## Why\n\nProve the closing-run section header.\n\n## What Changes\n\n- Add the capability.\n'
  )
  await writeFile(join(changeDir, 'tasks.md'), '## 1. Work\n\n- [x] 1.1 Done\n')
  await mkdir(join(changeDir, 'specs', 'cap-closing'), { recursive: true })
  await writeFile(join(changeDir, 'specs', 'cap-closing', 'spec.md'), delta)
}

describe('pinned OpenSpec 2.5 parser acceptance fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`reads ## Requirements ## as the requirements section on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-closing-run`)
      const { project, env } = await prepareProject(version, rootOrThrow(fixtureRoot))
      await mkdir(join(project, 'openspec', 'specs', 'cap-closing'), { recursive: true })
      await writeFile(
        join(project, 'openspec', 'specs', 'cap-closing', 'spec.md'),
        SPEC_WITH_CLOSING_RUNS
      )

      const validated = await runPinnedOpenspec(
        version,
        ['validate', '--specs', '--json'],
        project,
        env
      )
      const report = parsePinnedSuccessJson(validated, (payload) =>
        CliValidateReportSchema.parse(payload)
      )
      expect(report.items.find((entry) => entry.id === 'cap-closing')?.valid).toBe(true)

      const shown = await runPinnedOpenspec(
        version,
        ['show', 'cap-closing', '--type', 'spec', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(shown)
      const document = parsePinnedSuccessJson(shown, (payload) =>
        CliShowSpecDocumentSchema.parse(payload)
      )
      const names = document.requirements.map((entry) => entry.name)
      expect(names).toContain('Foo')
      expect(names.some((name) => name?.includes('#'))).toBe(false)

      // Historical carry-forward control: the 1.16.1 line reads the same closing-run header,
      // so acceptance is proven present on both lines rather than treated as new in 2.4.
      const boundary = await runBoundary(
        ['show', 'cap-closing', '--type', 'spec', '--json'],
        project,
        env
      )
      expect(boundary.exitCode, boundary.stdout + '\n' + boundary.stderr).toBe(0)
      const boundaryAnswer = CliShowSpecDocumentSchema.parse(JSON.parse(boundary.stdout))
      expect(boundaryAnswer.requirements.map((entry) => entry.name)).toContain('Foo')
    }, 60_000)

    it(`applies a ## ADDED Requirements ## delta on archive on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-closing-delta`)
      const { project, env } = await prepareProject(version, rootOrThrow(fixtureRoot))
      await prepareDeltaChange(version, project, env, 'closing', DELTA_WITH_CLOSING_RUN_HEADER)

      // Historical carry-forward control first: the 1.16.1 line reads this header too, so the
      // change already has a delta there and validates. This is equality evidence for the
      // transferred behavior, not a new-in-2.4 claim.
      const boundary = await runBoundary(['validate', 'closing', '--json'], project, env)
      expect(boundary.exitCode, boundary.stdout + '\n' + boundary.stderr).toBe(0)
      const boundaryReport = CliValidateReportSchema.parse(JSON.parse(boundary.stdout))
      expect(boundaryReport.items.find((entry) => entry.id === 'closing')).toMatchObject({
        valid: true,
        issues: [],
      })

      const validated = await runPinnedOpenspec(
        version,
        ['validate', 'closing', '--json'],
        project,
        env
      )
      const report = parsePinnedSuccessJson(validated, (payload) =>
        CliValidateReportSchema.parse(payload)
      )
      expect(report.items.find((entry) => entry.id === 'closing')).toMatchObject({
        valid: true,
        issues: [],
      })

      const archived = await runPinnedOpenspec(
        version,
        ['archive', 'closing', '--json', '--yes'],
        project,
        env
      )
      const result = parsePinnedSuccessJson(archived, (payload) => CliArchiveSchema.parse(payload))
      expect(result.archive).toMatchObject({ change: 'closing', specsUpdated: true })
      expect(result.archive?.totals).toMatchObject({
        added: 1,
        modified: 0,
        removed: 0,
        renamed: 0,
      })

      // The delta landed on disk: the archived main spec carries the requirement that sat under
      // the closing-run delta header.
      const mainSpec = await readFile(
        join(project, 'openspec', 'specs', 'cap-closing', 'spec.md'),
        'utf8'
      )
      expect(mainSpec).toContain('### Requirement: Closing run delta')
    }, 60_000)

    it(`masks an HTML-commented draft instead of reporting it as an orphan on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-comment-mask`)
      const { project, env } = await prepareProject(version, rootOrThrow(fixtureRoot))
      await prepareDeltaChange(version, project, env, 'masked', DELTA_WITH_COMMENTED_DRAFT)

      const validated = await runPinnedOpenspec(
        version,
        ['validate', 'masked', '--json'],
        project,
        env
      )
      const report = parsePinnedSuccessJson(validated, (payload) =>
        CliValidateReportSchema.parse(payload)
      )
      const issues = report.items.find((entry) => entry.id === 'masked')?.issues ?? []
      expect(issues.some((issue) => issue.message.includes('Commented draft'))).toBe(false)
      // The twin keeps the assertion honest: masking silence must not be the same as "report
      // nothing at all", so an uncommented requirement outside every delta section is still found.
      const twin = issues.find((issue) => issue.message.includes('Uncommented twin'))
      expect(twin).toMatchObject({ level: 'WARNING' })

      // Historical carry-forward control: the 1.16.1 line masks the same commented draft,
      // so masking is proven present on both lines rather than treated as new in 2.4.
      const boundary = await runBoundary(['validate', 'masked', '--json'], project, env)
      expect(boundary.exitCode, boundary.stdout + '\n' + boundary.stderr).toBe(0)
      const boundaryReport = CliValidateReportSchema.parse(JSON.parse(boundary.stdout))
      const boundaryIssues =
        boundaryReport.items.find((entry) => entry.id === 'masked')?.issues ?? []
      expect(boundaryIssues.some((issue) => issue.message.includes('Commented draft'))).toBe(false)
      expect(
        boundaryIssues.find((issue) => issue.message.includes('Uncommented twin'))
      ).toMatchObject({ level: 'WARNING' })
    }, 60_000)
  }
})

function rootOrThrow(root: string | null): string {
  if (!root) throw new Error('fixture root was not created')
  return root
}

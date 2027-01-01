/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Execute the pinned OpenSpec 2.5.0 `validate --report findings --json` contract
 *    against real fixture projects: the populated findings document, empty-scope
 *    documents, and the typed request-error envelope.
 * 2. Prove the merge-conflict INFO class stays verdict-neutral (`valid: true`, exit 0)
 *    and that the findings document never decodes as the full validation report.
 * 3. Prove the findings transport preserves the full-run exit rule: a failing fixture
 *    exits 1 while stdout stays one complete JSON document and `summary` keeps the
 *    full-run totals.
 * 4. Prove the purpose-marker case rules on the executed executable: a shouted `TODO`
 *    opening reports whatever follows, while a lowercase prose opener (`Todo el …`)
 *    stays quiet.
 * 5. Prove the MODIFIED scenario balance suffix: the drop error also describes what
 *    the block adds (`It adds 1 scenario not in the current spec: …`). The 1.14 line
 *    ships ~20 validate/parser fixes without changing these message surfaces; this
 *    suite carries them onto the v14 window as regression fixtures.
 * 6. Prove the 1.14.2 unapplied-content WARNING on the executed executable: delta text
 *    outside requirement blocks stays advisory (item `valid: true`, exit 0) while the
 *    findings document reports the span with the archive-loss message.
 *
 * Original request (2026-10-24): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — 1.14.3 in-window patch rotation re-run: the 1.14.2 unapplied-content WARNING contract
 *   survives (validator delta not in the 1.14.3 change set; assertions unchanged — re-verified,
 *   not relaxed).
 * Original request (2026-10-16): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — 1.14.2 in-window patch rotation fixture evidence (upstream #2054).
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
 *   pinned 2.4.1 executable through the v23 helper (v17 identifiers retired). Every findings
 *   case is unchanged on 2.3; the widened `config` item type is owned by the v23 widened-decoders fixture.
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
import { CliDiagnosticFailureSchema } from './cli-contracts/common.js'
import {
  CliValidateFindingsResultSchema,
  CliValidateFindingsSchema,
  CliValidateReportSchema,
  isCliValidateFindings,
} from './cli-contracts/workflow.js'

/** One shared upstream `fix` string answers every invalid findings request. */
const REPORT_REQUEST_FIX =
  'Use --report full|findings with --all, --changes, --specs, or --archived, ' +
  'without an item name. Do not combine archived and active scopes.'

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

/** A change whose delta MODIFIES requirements of a spec that does not exist. */
async function createModifiedAgainstMissingSpecChange(
  version: PinnedOpenspecV25Version,
  project: string,
  env: NodeJS.ProcessEnv,
  changeId: string
): Promise<void> {
  const created = await runPinnedOpenspec(version, ['new', 'change', changeId], project, env)
  expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
  const changeDir = join(project, 'openspec', 'changes', changeId)
  await writeFile(
    join(changeDir, 'proposal.md'),
    [
      '## Why',
      `${changeId} needs a contract update.`,
      '',
      '## What Changes',
      `- Modify the missing spec for ${changeId}.`,
      '',
    ].join('\n')
  )
  await mkdir(join(changeDir, 'specs', 'missing-spec'), { recursive: true })
  await writeFile(
    join(changeDir, 'specs', 'missing-spec', 'spec.md'),
    [
      '## MODIFIED Requirements',
      '',
      '### Requirement: Missing behavior',
      'The system SHALL preserve missing-target evidence.',
      '',
      '#### Scenario: Existing behavior',
      '- **WHEN** the delta is validated',
      '- **THEN** the merge conflict is advisory',
      '',
    ].join('\n')
  )
}

/** A loadable change that fails validation through an ERROR issue. */
async function createFailingChange(
  version: PinnedOpenspecV25Version,
  project: string,
  env: NodeJS.ProcessEnv,
  changeId: string
): Promise<void> {
  const created = await runPinnedOpenspec(version, ['new', 'change', changeId], project, env)
  expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
  const changeDir = join(project, 'openspec', 'changes', changeId)
  await writeFile(
    join(changeDir, 'proposal.md'),
    [
      '## Why',
      `${changeId} fails validation.`,
      '',
      '## What Changes',
      '- Add a requirement without scenarios.',
      '',
    ].join('\n')
  )
  await mkdir(join(changeDir, 'specs', 'billing'), { recursive: true })
  await writeFile(
    join(changeDir, 'specs', 'billing', 'spec.md'),
    [
      '## ADDED Requirements',
      '',
      '### Requirement: Broken rule',
      'The system SHALL fail validation.',
      '',
    ].join('\n')
  )
}

/** One main spec carrying a Purpose body and one requirement with scenarios. */
async function writeMainSpec(
  project: string,
  capability: string,
  purpose: string,
  scenarioNames: readonly string[]
): Promise<void> {
  const specDir = join(project, 'openspec', 'specs', capability)
  await mkdir(specDir, { recursive: true })
  const scenarios = scenarioNames.flatMap((name) => [
    '',
    `#### Scenario: ${name}`,
    '- **WHEN** the system runs',
    '- **THEN** the scenario holds',
  ])
  await writeFile(
    join(specDir, 'spec.md'),
    [
      `# ${capability} Specification`,
      '',
      '## Purpose',
      '',
      purpose,
      '',
      '## Requirements',
      '',
      `### Requirement: ${capability} rules`,
      `The system SHALL uphold the ${capability} contract.`,
      ...scenarios,
      '',
    ].join('\n')
  )
}

describe('pinned OpenSpec 2.5 validation findings fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`returns a populated findings document whose merge-conflict INFO stays verdict-neutral on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-findings-populated`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      await initProject(version, project, env)
      await createModifiedAgainstMissingSpecChange(version, project, env, 'test-change')

      const result = await runPinnedOpenspec(
        version,
        ['validate', '--all', '--report', 'findings', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      // The merge conflict is advisory: the item stays valid and the run exits 0.
      const findings = parsePinnedSuccessJson(result, (payload) =>
        CliValidateFindingsResultSchema.parse(payload)
      )
      expect(isCliValidateFindings(findings)).toBe(true)
      if (!isCliValidateFindings(findings)) return

      expect(findings.report).toEqual({
        kind: 'validation-findings',
        version: '1.0',
        scope: 'all',
        returnedItems: 1,
        totalItems: 1,
      })
      expect(findings.itemFindings).toHaveLength(1)
      const item = findings.itemFindings[0]
      expect(item.id).toBe('test-change')
      expect(item.type).toBe('change')
      expect(item.valid).toBe(true)
      expect(item.issues).toEqual([
        {
          level: 'INFO',
          path: 'missing-spec/spec.md',
          message: expect.stringContaining('Archive would refuse this delta'),
        },
      ])
      // summary/root are the full-run values the CLI computed over every item.
      expect(findings.summary.totals).toEqual({ items: 1, passed: 1, failed: 0 })
      expect(findings.root).toMatchObject({ source: 'nearest' })

      // The findings document is not the full report: no `items` collection decodes.
      const payload = JSON.parse(result.stdout)
      expect(CliValidateReportSchema.safeParse(payload).success).toBe(false)
    }, 60_000)

    it(`returns the empty-scope findings document for specs and archived scopes on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-findings-empty`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)

      // A zero-spec project yields the normal success document, not a failure sum type.
      const specs = parsePinnedSuccessJson(
        await runPinnedOpenspec(
          version,
          ['validate', '--specs', '--report', 'findings', '--json'],
          project,
          env
        ),
        (payload) => CliValidateFindingsSchema.parse(payload)
      )
      expect(specs.report).toEqual({
        kind: 'validation-findings',
        version: '1.0',
        scope: 'specs',
        returnedItems: 0,
        totalItems: 0,
      })
      expect(specs.itemFindings).toEqual([])
      expect(specs.summary.totals).toEqual({ items: 0, passed: 0, failed: 0 })

      // Archived is a separate scope answering the same envelope.
      const archived = parsePinnedSuccessJson(
        await runPinnedOpenspec(
          version,
          ['validate', '--archived', '--report', 'findings', '--json'],
          project,
          env
        ),
        (payload) => CliValidateFindingsSchema.parse(payload)
      )
      expect(archived.report).toMatchObject({ kind: 'validation-findings', scope: 'archived' })
      expect(archived.report.returnedItems).toBe(0)
      expect(archived.report.totalItems).toBe(0)
      expect(archived.itemFindings).toEqual([])
    }, 60_000)

    it(`rejects every invalid findings request through the typed status envelope on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-findings-request-error`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      await createModifiedAgainstMissingSpecChange(version, project, env, 'test-change')

      const invalidRequests: readonly [readonly string[], string][] = [
        // No explicit bulk scope.
        [['validate', '--report', 'findings', '--json'], 'requires an explicit bulk scope'],
        // An item name cannot ride a report.
        [
          ['validate', 'test-change', '--report', 'findings', '--json'],
          'cannot be combined with an item name',
        ],
        // Unknown report value.
        [['validate', '--all', '--report', 'bogus', '--json'], "Unknown validation report 'bogus'"],
        // Archived and active scopes cannot mix.
        [
          ['validate', '--all', '--archived', '--report', 'findings', '--json'],
          'cannot combine archived and active scopes',
        ],
      ]

      for (const [args, messagePart] of invalidRequests) {
        const result = await runPinnedOpenspec(version, args, project, env)
        expect(result.exitCode, `${args.join(' ')}\n${result.stdout}\n${result.stderr}`).toBe(1)
        // The request error keeps the JSON stream discipline: one stdout document.
        expectPinnedJsonDiscipline(result)
        const failure = parsePinnedJson(result, (payload) =>
          CliDiagnosticFailureSchema.parse(payload)
        )
        expect(failure.status[0]).toMatchObject({
          severity: 'error',
          code: 'invalid_validation_report_request',
          message: expect.stringContaining(messagePart),
          fix: REPORT_REQUEST_FIX,
        })
        // The envelope is never mistaken for a findings document.
        const payload = JSON.parse(result.stdout)
        expect(isCliValidateFindings(payload)).toBe(false)
        expect(CliValidateFindingsSchema.safeParse(payload).success).toBe(false)
      }
    }, 60_000)

    it(`keeps the full-run exit rule while findings decoding stays exit-code-blind on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-findings-failing`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      await createModifiedAgainstMissingSpecChange(version, project, env, 'info-change')
      await createFailingChange(version, project, env, 'failing-change')

      const result = await runPinnedOpenspec(
        version,
        ['validate', '--changes', '--report', 'findings', '--json'],
        project,
        env
      )
      // Findings never re-labels verdicts: failed > 0 keeps the full-run exit rule.
      expect(result.exitCode).toBe(1)
      // Decoding consults stdout only, never the exit code.
      const findings = parsePinnedJson(result, (payload) =>
        CliValidateFindingsSchema.parse(payload)
      )
      expect(findings.report).toMatchObject({ scope: 'changes', returnedItems: 2, totalItems: 2 })
      // Both items carry issues, so both return; totals reflect the real failure.
      expect(findings.summary.totals).toEqual({ items: 2, passed: 1, failed: 1 })
      const failing = findings.itemFindings.find((item) => item.id === 'failing-change')
      expect(failing?.valid).toBe(false)
      expect(failing?.issues[0]).toMatchObject({ level: 'ERROR', path: 'billing/spec.md' })
      const advisory = findings.itemFindings.find((item) => item.id === 'info-change')
      expect(advisory?.valid).toBe(true)
      expect(advisory?.issues[0]?.level).toBe('INFO')
    }, 60_000)

    it(`reports a shouted TODO purpose but not a lowercase prose opener on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-purpose-case-rules`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      // Shouted capitals stay a marker whatever follows (no punctuation needed).
      await writeMainSpec(
        project,
        'todo-shouted',
        'TODO write this later after the migration lands and the team agrees.',
        ['Marker reported']
      )
      // A lowercase `todo`/`tbd` opener is ordinary prose (Spanish/Portuguese
      // sentence openers) unless punctuation or the line end says otherwise.
      await writeMainSpec(
        project,
        'todo-lowercase',
        'Todo el sistema de exportación conserva sus garantías de integridad.',
        ['Prose opener ignored']
      )

      const result = await runPinnedOpenspec(
        version,
        ['validate', '--specs', '--report', 'findings', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      const findings = parsePinnedSuccessJson(result, (payload) =>
        CliValidateFindingsResultSchema.parse(payload)
      )
      expect(isCliValidateFindings(findings)).toBe(true)
      if (!isCliValidateFindings(findings)) return

      expect(findings.report).toMatchObject({ scope: 'specs', returnedItems: 1, totalItems: 2 })
      // The findings document returns only items carrying issues, so the quiet
      // prose spec stays absent while the shouted marker returns.
      expect(findings.itemFindings).toHaveLength(1)
      const shouted = findings.itemFindings[0]
      expect(shouted.id).toBe('todo-shouted')
      expect(shouted.issues).toHaveLength(1)
      expect(shouted.issues[0]).toMatchObject({
        level: 'WARNING',
        path: 'overview',
        message: expect.stringContaining('still a placeholder'),
      })
      // The placeholder WARNING never fails the item on its own.
      expect(shouted.valid).toBe(true)
      // Summary keeps the full-run totals over both specs.
      expect(findings.summary.totals).toEqual({ items: 2, passed: 2, failed: 0 })
    }, 60_000)

    it(`describes both the dropped and the added scenarios in the MODIFIED balance suffix on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-modified-balance`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      await writeMainSpec(project, 'billing', 'Describes how billing totals are computed.', [
        'Recompute on correction',
        'Regional surcharge',
      ])

      const created = await runPinnedOpenspec(
        version,
        ['new', 'change', 'modify-billing'],
        project,
        env
      )
      expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
      const changeDir = join(project, 'openspec', 'changes', 'modify-billing')
      await writeFile(
        join(changeDir, 'proposal.md'),
        [
          '## Why',
          'modify-billing updates the billing contract.',
          '',
          '## What Changes',
          '- Modify the billing totals requirement.',
          '',
        ].join('\n')
      )
      await mkdir(join(changeDir, 'specs', 'billing'), { recursive: true })
      await writeFile(
        join(changeDir, 'specs', 'billing', 'spec.md'),
        [
          '## MODIFIED Requirements',
          '',
          '### Requirement: billing rules',
          'The system SHALL compute billing totals accurately with audit evidence.',
          '',
          '#### Scenario: Recompute on correction',
          '- **WHEN** an invoice correction arrives',
          '- **THEN** totals are recomputed from the raw ledger',
          '',
          '#### Scenario: Audit trail',
          '- **WHEN** totals are recomputed',
          '- **THEN** an audit record is written',
          '',
        ].join('\n')
      )

      const result = await runPinnedOpenspec(
        version,
        ['validate', '--changes', '--report', 'findings', '--json'],
        project,
        env
      )
      // The dropped scenario is a real ERROR: the full-run exit rule keeps exit 1.
      expect(result.exitCode).toBe(1)
      expectPinnedJsonDiscipline(result)
      const findings = parsePinnedJson(result, (payload) =>
        CliValidateFindingsSchema.parse(payload)
      )
      expect(findings.summary.totals).toEqual({ items: 1, passed: 0, failed: 1 })
      const item = findings.itemFindings[0]
      expect(item?.id).toBe('modify-billing')
      expect(item?.valid).toBe(false)
      // 1.13.2 balance suffix: one message names both halves of the diff — the
      // scenario the current spec still has and the one the block adds.
      expect(item?.issues[0]).toMatchObject({ level: 'ERROR', path: 'billing/spec.md' })
      const message = item?.issues[0]?.message ?? ''
      expect(message).toContain(
        'omits scenario(s) the current spec still has: "Regional surcharge"'
      )
      expect(message).toContain(
        'The modified block has 2 scenarios; the current spec has 2 scenarios.'
      )
      expect(message).toContain('It adds 1 scenario not in the current spec: "Audit trail"')
    }, 60_000)

    it(`warns about delta text outside requirement blocks without failing the item on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-unapplied-content`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await initProject(version, project, env)
      const created = await runPinnedOpenspec(
        version,
        ['new', 'change', 'loose-delta-text'],
        project,
        env
      )
      expect(created.exitCode, created.stdout + '\n' + created.stderr).toBe(0)
      const changeDir = join(project, 'openspec', 'changes', 'loose-delta-text')
      await writeFile(
        join(changeDir, 'proposal.md'),
        [
          '## Why',
          'loose-delta-text carries text outside requirement blocks.',
          '',
          '## What Changes',
          '- Add one requirement plus loose prose.',
          '',
        ].join('\n')
      )
      await mkdir(join(changeDir, 'specs', 'loose-notes'), { recursive: true })
      await writeFile(
        join(changeDir, 'specs', 'loose-notes', 'spec.md'),
        [
          '## ADDED Requirements',
          '',
          'This paragraph sits between the section header and the first requirement,',
          'so archive would drop it silently without the 1.14.2 warning.',
          '',
          '### Requirement: Kept behavior',
          'The system SHALL keep this requirement through archive.',
          '',
          '#### Scenario: Lands in the main spec',
          '- **WHEN** the change is archived',
          '- **THEN** the requirement reaches the main spec',
          '',
        ].join('\n')
      )

      const result = await runPinnedOpenspec(
        version,
        ['validate', '--changes', '--report', 'findings', '--json'],
        project,
        env
      )
      expectPinnedJsonDiscipline(result)
      // The unapplied-content finding is advisory: the item stays valid and exits 0.
      const findings = parsePinnedSuccessJson(result, (payload) =>
        CliValidateFindingsResultSchema.parse(payload)
      )
      expect(isCliValidateFindings(findings)).toBe(true)
      if (!isCliValidateFindings(findings)) return

      expect(findings.itemFindings).toHaveLength(1)
      const item = findings.itemFindings[0]
      expect(item.id).toBe('loose-delta-text')
      expect(item.valid).toBe(true)
      expect(item.issues).toHaveLength(1)
      expect(item.issues[0]).toMatchObject({
        level: 'WARNING',
        path: 'loose-notes/spec.md',
        line: 3,
      })
      expect(item.issues[0].message).toContain(
        'is not carried into the main spec by archive. Move it into a requirement, or into proposal.md or design.md.'
      )
      expect(findings.summary.totals).toEqual({ items: 1, passed: 1, failed: 0 })
    }, 60_000)
  }
})

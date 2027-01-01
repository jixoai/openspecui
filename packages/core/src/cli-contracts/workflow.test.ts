/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Lock OpenSpec 1.8/1.9 Status artifact status, dependency arrays, and planning completion.
 * 2. Lock Apply and Archive operation-instruction payloads at the CLI contract boundary.
 * 3. Lock the `schemas --json` success/failure sum type and archived Validate report decoding.
 * 4. Lock the OpenSpec 1.11 batch Status envelope, `show --diff` contract, capability gates,
 *    and the OpenSpec 1.10 `init --language` argv passthrough.
 * 5. Lock the OpenSpec 1.12 validate findings report beside the full report: filtered
 *    itemFindings with at least one issue each, returnedItems bounded by totalItems,
 *    preserved full-run totals, exit-code-free decoding, the empty-scope success
 *    document, the `invalid_validation_report_request` failure envelope, a
 *    discriminator-shape (not key-presence) union guard, and the capability-gated
 *    `validateFindings` executor method that owns the whole `--report` argv.
 * 6. Lock the OpenSpec 1.13 Apply Instructions additive members against the two executed
 *    1.13.0 payloads (blocked and ready): `missingPrerequisites` is the build-order
 *    closure preserved verbatim even in the ready state, `warnings` appears only when
 *    upstream spreads it, both stay optional with no empty-array default, and neither
 *    changes `state`/`progress`/`tasks`/`missingArtifacts` facts.
 * 7. Lock the OpenSpec 1.13.1 decode regression named by Round-B N5: the patch's new
 *    error codes (`store_remove_contains_registered_store`, `invalid_item`) ride the
 *    existing generic diagnostic carriers as open strings, and a non-zero exit keeps
 *    structured stdout/stderr as process evidence instead of being downgraded to a
 *    contract failure.
 * 8. Lock the OpenSpec 1.13.2 Apply tracking-evidence members: `taskTrackingConfigured`
 *    is always a boolean when the 1.13.2 executable emits it (true even with zero
 *    matched files), `unavailableTrackingFiles` carries absolute path + verbatim
 *    reason and is absent when every matched file is readable, and 1.13.0/1.13.1
 *    payloads (also admitted by the window) decode with both members absent — never
 *    a synthesized `false` or empty array.
 * 9. Lock the OpenSpec 1.14 typed-contract delta (references/openspec-1.14.0-report.md,
 *    Verified CLI observations): apply tasks gain `sourcePath` (absolute) and `line`
 *    (1-based) as optional members so older in-flight payloads keep decoding; the show
 *    Spec document gains requirement/scenario `name` members preserved by CLI value
 *    (non-string names rejected, old snapshots without names still decode); Status
 *    gains the top-level `warnings` advisory array (single success and batch healthy
 *    entries) verbatim with absent-when-upstream-absent semantics; the change list
 *    gains the per-entry `archived` boolean from `list --archived`/`--all`; and the
 *    new `openspec version --json` envelope decodes with `schemaVersion: 1`, install
 *    facts, and a passthrough `update` member that only `--check` emits.
 *
 * Original request (2026-08-01): adapt the complete observable OpenSpec 1.7 workflow protocol.
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-09-17): "Openspec 1.13.1 释放了…" — change-list nested/warnings projection (update-openspec-cli-1131 Slice 2).
 * Original request (2026-09-17): "Openspec 1.13.1 释放了…" — generic diagnostics decode-regression evidence (update-openspec-cli-1131 Slice 4).
 * Original request (2026-09-26): "Openspec 1.13.2 释放了…" — Apply tracking-evidence decode contract (update-openspec-cli-1132 Slice 2).
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue" — typed contracts Slice 2 (target-openspec-cli-114-line);
 *   Slice 5 fixture-matrix lane hygiene: the typed-fact guard annotation becomes optional
 *   members (matching the optional schema members) and the version-command execute mock
 *   declares its argv parameter so the workflow-contract typecheck lane compiles.
 * 2026-10-25 (target-openspec-cli-15-line Slice 4): the capability-transport fixture set
 * rotates to the admitted 1.15 line (admitted 1.15.0; first below-window refusal 1.14.0);
 * the older retained series keep proving capability-boundary rejections only.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates the set to the v16 window (admitted
 *   1.16.0 as `capabilities117`; first below-window refusal 1.15.0); captured 1.14/1.15
 *   decode payloads keep their own version literals because they are executable evidence,
 *   not admission facts.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): the capability-transport fixture set rotates to the
 *   admitted 1.17 line (admitted 1.17.0 as `capabilities25`; first below-window refusal
 *   1.16.0); captured 1.14/1.15 decode payloads keep their own version literals because they
 *   are executable evidence, not admission facts.
 * 2026-12-07 (target/openspec-cli-2): the set rotates to OpenSpec 2.3 (admitted 2.3.0 as
 *   `capabilities25`; first below-window refusal is now the retained 1.17.0 as
 *   `capabilities117`). Lifecycle is the one 2.3-only reader: its gated method is proven to
 *   refuse before any argv exists on a non-admitted session.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation to OpenSpec 2.4.2; current-line
 *   capability comments follow the admitted 2.4 window, gated behavior and fixtures unchanged.
 * 2027-01-01 (update-openspec-cli-25): the capability set rotates to the admitted 2.5 window
 *   (admitted 2.5.0 as `capabilities25`), and every hand-authored Apply success payload carries the
 *   now-required `trackingFiles` member (captured 1.13/1.14 payloads predate it and record the
 *   added fixture member in their comments).
 */
import { beforeEach, describe, expect, it, vi, type Mock, type MockInstance } from 'vitest'
import { CliExecutor, type CliResult } from '../cli-executor.js'
import { ConfigManager } from '../config.js'
import { deriveOpenSpecCliCapabilities, parseOpenSpecCliVersion } from '../openspec-compat.js'
import {
  CliBatchStatusSchema,
  isCliBatchStatusEntryFailure,
  isCliBatchStatusRootSelectionFailure,
} from './batch-status.js'
import { parseCliCommandResult } from './command-result.js'
import { CliDiagnosticFailureSchema } from './common.js'
import { OpenSpecCliContractExecutor } from './executor.js'
import {
  CliSchemasFailureSchema,
  CliSchemasSchema,
  CliSchemasSuccessSchema,
  isCliSchemasFailure,
} from './schema-resolution.js'
import { CliShowChangeDiffSchema, CliShowChangeDiffSuccessSchema } from './show-diff.js'
import { CliStoreCleanupSchema } from './store.js'
import {
  CliApplyInstructionsSuccessSchema,
  CliArchiveSchema,
  CliChangeListSchema,
  CliShowSpecSchema,
  CliUpdatePlanSchema,
  CliValidateFindingsResultSchema,
  CliValidateFindingsSchema,
  CliValidateReportSchema,
  CliValidateSchema,
  CliVersionSchema,
  CliWorkflowStatusSuccessSchema,
  isCliValidateFindings,
  type CliChangeListWarning,
} from './workflow.js'

const root = { path: '/repo', source: 'nearest' as const }

const planningHome = {
  kind: 'repo',
  root: '/repo',
  changesDir: '/repo/openspec/changes',
  defaultSchema: 'spec-driven',
}

const actionContext = {
  mode: 'repo-local',
  sourceOfTruth: 'repo',
  planningArtifacts: ['proposal', 'specs', 'tasks'],
  linkedContext: [],
  allowedEditRoots: ['/repo'],
  requiresAffectedAreaSelection: false,
  constraints: [],
}

function statusPayload(overrides: Record<string, unknown> = {}) {
  return {
    changeName: 'add-auth',
    schemaName: 'spec-driven',
    planningHome,
    changeRoot: '/repo/openspec/changes/add-auth',
    artifactPaths: {},
    isPlanningComplete: false,
    isComplete: false,
    applyRequires: ['tasks'],
    nextSteps: [],
    actionContext,
    artifacts: [],
    root,
    ...overrides,
  }
}

describe('OpenSpec 1.7 workflow CLI contracts', () => {
  it('preserves skipped artifacts and exact requires edges from Status', () => {
    const parsed = CliWorkflowStatusSuccessSchema.parse(
      statusPayload({
        changeName: 'skip-specs',
        artifactPaths: {
          proposal: {
            outputPath: 'proposal.md',
            resolvedOutputPath: '/repo/openspec/changes/skip-specs/proposal.md',
            existingOutputPaths: ['/repo/openspec/changes/skip-specs/proposal.md'],
          },
          specs: {
            outputPath: 'specs/**/*.md',
            resolvedOutputPath: '/repo/openspec/changes/skip-specs/specs/**/*.md',
            existingOutputPaths: [],
          },
          tasks: {
            outputPath: 'tasks.md',
            resolvedOutputPath: '/repo/openspec/changes/skip-specs/tasks.md',
            existingOutputPaths: [],
          },
        },
        artifacts: [
          { id: 'proposal', outputPath: 'proposal.md', status: 'done', requires: [] },
          { id: 'specs', outputPath: 'specs/**/*.md', status: 'skipped', requires: ['proposal'] },
          { id: 'tasks', outputPath: 'tasks.md', status: 'ready', requires: ['specs'] },
        ],
      })
    )

    expect(parsed.artifacts[1]).toEqual({
      id: 'specs',
      outputPath: 'specs/**/*.md',
      status: 'skipped',
      requires: ['proposal'],
    })
    expect(parsed.artifacts[2]?.requires).toEqual(['specs'])
  })

  it('preserves Apply project context and operation guidance separately', () => {
    const parsed = CliApplyInstructionsSuccessSchema.parse({
      changeName: 'add-auth',
      changeDir: '/repo/openspec/changes/add-auth',
      schemaName: 'spec-driven',
      contextFiles: {},
      progress: { total: 1, complete: 0, remaining: 1 },
      tasks: [{ id: '1', description: 'Implement auth.', done: false }],
      trackingFiles: [],
      state: 'ready',
      instruction: 'Implement pending tasks.',
      context: 'Authentication changes require a threat model.',
      operationGuidance: ['Run security-focused tests before completion.'],
      root,
    })

    expect(parsed.context).toBe('Authentication changes require a threat model.')
    expect(parsed.operationGuidance).toEqual(['Run security-focused tests before completion.'])
  })
})

describe('OpenSpec 1.8/1.9 workflow CLI contracts', () => {
  it('requires the explicit planning-completion fact from Status', () => {
    const parsed = CliWorkflowStatusSuccessSchema.parse(
      statusPayload({ isPlanningComplete: true, isComplete: true })
    )
    expect(parsed.isPlanningComplete).toBe(true)

    expect(
      CliWorkflowStatusSuccessSchema.safeParse(statusPayload({ isPlanningComplete: undefined }))
        .success
    ).toBe(false)
  })

  it('keeps the retained isComplete alias optional as raw CLI evidence', () => {
    const { isComplete, ...withoutAlias } = statusPayload({ isPlanningComplete: false })
    void isComplete
    const parsed = CliWorkflowStatusSuccessSchema.parse(withoutAlias)
    expect(parsed.isPlanningComplete).toBe(false)
    expect(parsed.isComplete).toBeUndefined()
  })

  it('preserves a successful schemas array', () => {
    const payload = [
      {
        name: 'spec-driven',
        description: 'Spec-driven schema.',
        artifacts: ['proposal', 'tasks'],
        source: 'project',
      },
    ]
    const parsed = CliSchemasSchema.parse(payload)
    expect(parsed).toEqual(payload)
    expect(isCliSchemasFailure(parsed)).toBe(false)
    expect(CliSchemasSuccessSchema.safeParse(payload).success).toBe(true)
  })

  it('decodes the 1.9 selected-Root schemas failure envelope without inventing a catalog', () => {
    const envelope = {
      schemas: [],
      root: null,
      status: [
        {
          severity: 'error',
          code: 'root-selection',
          message: 'No openspec project root found.',
        },
      ],
    }
    const parsed = CliSchemasSchema.parse(envelope)
    expect(isCliSchemasFailure(parsed)).toBe(true)
    if (isCliSchemasFailure(parsed)) {
      expect(parsed.root).toBeNull()
      expect(parsed.schemas).toEqual([])
      expect(parsed.status[0]).toMatchObject({
        severity: 'error',
        code: 'root-selection',
      })
    }
    expect(CliSchemasFailureSchema.safeParse(envelope).success).toBe(true)
    // The failure envelope is never a successful schema array.
    expect(CliSchemasSuccessSchema.safeParse(envelope).success).toBe(false)
  })

  it('rejects a schemas failure envelope without diagnostics', () => {
    expect(CliSchemasFailureSchema.safeParse({ schemas: [], root: null, status: [] }).success).toBe(
      false
    )
  })

  it('decodes a 1.9 archived validation report through the ordinary Validate envelope', () => {
    const report = {
      items: [
        {
          id: '2026-01-01-done-change',
          type: 'change',
          valid: false,
          issues: [
            {
              level: 'ERROR',
              path: 'tasks.md',
              message: '2 incomplete tasks (0/2 completed)',
            },
          ],
          durationMs: 4,
        },
      ],
      summary: {
        totals: { items: 1, passed: 0, failed: 1 },
        byType: { change: { items: 1, passed: 0, failed: 1 } },
      },
      version: '1.0',
      root,
    }
    const parsed = CliValidateSchema.parse(report)
    if (!Array.isArray(parsed) && !('status' in parsed)) {
      expect(parsed.items[0]?.valid).toBe(false)
      expect(parsed.items[0]?.issues[0]).toMatchObject({
        level: 'ERROR',
        path: 'tasks.md',
      })
      expect(parsed.summary.totals.failed).toBe(1)
    }
  })

  it('preserves archive retirement warnings as upstream evidence', () => {
    const parsed = CliArchiveSchema.parse({
      archive: {
        change: 'retire-capability',
        archivedAs: '2026-08-15-retire-capability',
        path: '/repo/openspec/changes/archive/2026-08-15-retire-capability',
        specsUpdated: true,
        totals: { added: 0, modified: 0, removed: 3, renamed: 0 },
        warnings: ['Capability spec-code fully retired and removed.'],
      },
      root,
    })
    expect(parsed.archive?.warnings).toEqual(['Capability spec-code fully retired and removed.'])
    expect(parsed.archive?.totals?.removed).toBe(3)
  })

  it('preserves an archive failure payload with diagnostics and no result object', () => {
    const parsed = CliArchiveSchema.parse({
      archive: null,
      root,
      status: [
        {
          severity: 'error',
          code: 'archive-blocked',
          message: 'Scenario loss detected; archiving was refused.',
        },
      ],
    })
    expect(parsed.archive).toBeNull()
    expect(parsed.status?.[0]).toMatchObject({ severity: 'error' })
  })
})

// Capabilities under the OpenSpecUI 25 single-series window: stable 2.5.x derives every
// command-surface capability, including the 2.3-introduced lifecycle reader; every retired
// line (2.4/2.3/1.17/1.15/1.14/1.13/1.12/1.11/1.10) derives none and proves capability-boundary
// rejections only.
const capabilities25 = deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('2.5.0'))
const capabilities117 = deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('1.17.0'))
const capabilities115 = deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('1.15.0'))
const capabilities112 = deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('1.12.0'))
const capabilities111 = deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('1.11.0'))
const capabilities110 = deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('1.10.0'))

function batchEntryPayload(overrides: Record<string, unknown> = {}) {
  const { root: _entryRoot, ...withoutRoot } = statusPayload()
  void _entryRoot
  return { ...withoutRoot, ...overrides }
}

const failedEntryPayload = {
  changeName: 'broken-change',
  status: [
    {
      severity: 'error',
      code: 'change_error',
      message: 'Unknown schema "ghost" referenced by broken-change.',
    },
  ],
}

describe('OpenSpec 1.11 batch Status CLI contract', () => {
  it('decodes healthy batch entries with the envelope-owned root only', () => {
    const parsed = CliBatchStatusSchema.parse({
      changes: [batchEntryPayload()],
      root,
    })

    expect(parsed.changes).toHaveLength(1)
    const entry = parsed.changes[0]
    if (entry === undefined) throw new Error('missing batch entry')
    expect(isCliBatchStatusEntryFailure(entry)).toBe(false)
    expect(entry.changeName).toBe('add-auth')
    expect('root' in entry && entry.root !== undefined).toBe(false)
    expect(parsed.root).toEqual(root)
    expect(parsed.message).toBeUndefined()
  })

  it('decodes an exit-1 partial-failure batch from stdout without consulting the exit code', () => {
    const stdout = JSON.stringify({
      changes: [batchEntryPayload(), failedEntryPayload],
      root,
    })
    // The whole-result success gate (requireCommandData) treats exit 1 as failure;
    // the batch contract must still decode the complete stdout envelope.
    const parsed = parseCliCommandResult(
      { success: false, stdout, stderr: '', exitCode: 1 } satisfies CliResult,
      CliBatchStatusSchema
    )

    expect(parsed.contractError).toBeUndefined()
    expect(parsed.data).not.toBeNull()
    const failure = parsed.data?.changes.find(isCliBatchStatusEntryFailure)
    expect(failure).toEqual(failedEntryPayload)
    const healthy = parsed.data?.changes.find((entry) => !isCliBatchStatusEntryFailure(entry))
    expect(healthy?.changeName).toBe('add-auth')
  })

  it('decodes the empty-set message envelope', () => {
    const parsed = CliBatchStatusSchema.parse({
      changes: [],
      message: 'No active changes.',
      root,
    })

    expect(parsed.changes).toEqual([])
    expect(parsed.message).toBe('No active changes.')
    expect(isCliBatchStatusRootSelectionFailure(parsed)).toBe(false)
  })

  it('preserves the root-selection failure null shape with its diagnostics', () => {
    const envelope = {
      changes: [],
      root: null,
      status: [
        {
          severity: 'error',
          code: 'root-selection',
          message: 'No openspec project root found.',
        },
      ],
    }
    const parsed = CliBatchStatusSchema.parse(envelope)

    expect(parsed.changes).toEqual([])
    expect(parsed.root).toBeNull()
    expect(isCliBatchStatusRootSelectionFailure(parsed)).toBe(true)
    expect(parsed.status?.[0]).toMatchObject({
      severity: 'error',
      code: 'root-selection',
    })
  })

  it('rejects a failure entry without diagnostics', () => {
    expect(
      CliBatchStatusSchema.safeParse({
        changes: [{ changeName: 'broken-change', status: [] }],
        root,
      }).success
    ).toBe(false)
  })
})

describe('OpenSpec 1.11 show --diff CLI contract', () => {
  const diffPayload = {
    id: 'add-auth',
    title: 'Add authentication',
    deltaCount: 2,
    deltas: [
      {
        spec: 'auth',
        operation: 'MODIFIED',
        description: 'Modified requirement body.',
        requirement: {
          text: 'The system SHALL require authentication.',
          scenarios: [{ rawText: '#### Scenario: unauthenticated request' }],
        },
        diff: '@@ -1,4 +1,5 @@\n ### Requirement: Authentication\n-Old line\n+New line',
        warning:
          'Header differs from the main spec\'s "authentication" only in case or spacing; archive matches names exactly, so reconcile them before archiving',
      },
      {
        spec: 'auth',
        operation: 'ADDED',
        description: 'New requirement.',
        requirement: {
          text: 'The system SHALL rate limit logins.',
          scenarios: [{ rawText: '#### Scenario: brute force' }],
        },
      },
    ],
    root,
  }

  it('decodes MODIFIED-only diff and warning fields alongside unchanged other operations', () => {
    const parsed = CliShowChangeDiffSuccessSchema.parse(diffPayload)

    expect(parsed.deltas[0]).toMatchObject({
      spec: 'auth',
      operation: 'MODIFIED',
      diff: expect.stringContaining('@@ -1,4 +1,5 @@'),
    })
    expect(parsed.deltas[0]?.warning).toContain('only in case or spacing')
    expect(parsed.deltas[1]).toMatchObject({ spec: 'auth', operation: 'ADDED' })
    expect(parsed.deltas[1]?.diff).toBeUndefined()
    expect(parsed.deltas[1]?.warning).toBeUndefined()
    expect(parsed.deltaCount).toBe(2)
    expect(parsed.root).toEqual(root)
  })

  it('still decodes a plain show payload without diff evidence', () => {
    const parsed = CliShowChangeDiffSuccessSchema.parse({
      id: 'add-auth',
      title: 'Add authentication',
      deltaCount: 1,
      deltas: [
        {
          spec: 'auth',
          operation: 'RENAMED',
          description: 'Rename a requirement.',
          rename: { from: 'Old name', to: 'New name' },
        },
      ],
      root,
    })

    expect(parsed.deltas[0]?.rename).toEqual({ from: 'Old name', to: 'New name' })
  })

  it('rejects an ADDED delta that carries diff evidence', () => {
    const result = CliShowChangeDiffSuccessSchema.safeParse({
      id: 'add-auth',
      title: 'Add authentication',
      deltaCount: 1,
      deltas: [
        {
          spec: 'auth',
          operation: 'ADDED',
          description: 'New requirement.',
          requirement: {
            text: 'The system SHALL rate limit logins.',
            scenarios: [{ rawText: '#### Scenario: brute force' }],
          },
          diff: '@@ -0,0 +1,2 @@\n+New requirement.',
        },
      ],
      root,
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['deltas', 0, 'diff'])
      expect(result.error.issues[0]?.message).toContain(
        'Only MODIFIED deltas carry diff evidence; ADDED deltas never do.'
      )
    }
  })

  it('rejects a REMOVED delta that carries warning evidence', () => {
    const result = CliShowChangeDiffSuccessSchema.safeParse({
      id: 'add-auth',
      title: 'Add authentication',
      deltaCount: 1,
      deltas: [
        {
          spec: 'auth',
          operation: 'REMOVED',
          description: 'Removed requirement.',
          requirement: {
            text: 'The system SHALL require authentication.',
            scenarios: [{ rawText: '#### Scenario: unauthenticated request' }],
          },
          warning: 'No main spec exists at openspec/specs/auth/spec.md',
        },
      ],
      root,
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['deltas', 0, 'warning'])
      expect(result.error.issues[0]?.message).toContain(
        'Only MODIFIED deltas carry warning evidence; REMOVED deltas never do.'
      )
    }
  })

  it('keeps the shared diagnostic failure union for unknown items', () => {
    const parsed = CliShowChangeDiffSchema.parse({
      status: [
        {
          severity: 'error',
          code: 'unknown_item',
          message: "Unknown item 'ghost-change'.",
        },
      ],
    })

    expect('deltas' in parsed).toBe(false)
    if (!('deltas' in parsed)) {
      expect(parsed.status[0]).toMatchObject({ code: 'unknown_item' })
    }
  })
})

/**
 * Executed `validate --all --report findings --json` document from the pinned v1.12.0
 * build (references/openspec-1.12.0-report.md): the item stays `valid: true` with one
 * merge-conflict INFO issue and the run exits 0.
 */
const executedFindingsDocument = {
  report: {
    kind: 'validation-findings',
    version: '1.0',
    scope: 'all',
    returnedItems: 1,
    totalItems: 1,
  },
  itemFindings: [
    {
      id: 'test-change',
      type: 'change',
      valid: true,
      issues: [
        {
          level: 'INFO',
          path: 'missing-spec/spec.md',
          message:
            'Archive would refuse this delta: missing-spec: target spec does not exist; only ADDED requirements are allowed for new specs. MODIFIED and RENAMED operations require an existing spec.',
        },
      ],
      durationMs: 19,
    },
  ],
  summary: {
    totals: { items: 1, passed: 1, failed: 0 },
    byType: {
      change: { items: 1, passed: 1, failed: 0 },
      spec: { items: 0, passed: 0, failed: 0 },
    },
  },
  root: { path: '/private/tmp/os112-fixture', source: 'nearest' },
}

describe('OpenSpec 1.12 validate findings CLI contract', () => {
  it('decodes the executed populated findings document with preserved full-run totals', () => {
    const parsed = CliValidateFindingsSchema.parse(executedFindingsDocument)

    expect(parsed.report).toEqual({
      kind: 'validation-findings',
      version: '1.0',
      scope: 'all',
      returnedItems: 1,
      totalItems: 1,
    })
    expect(parsed.itemFindings).toHaveLength(1)
    const finding = parsed.itemFindings[0]
    if (finding === undefined) throw new Error('missing finding')
    expect(finding.id).toBe('test-change')
    expect(finding.type).toBe('change')
    // INFO is verdict-neutral: the item carrying it stays valid.
    expect(finding.valid).toBe(true)
    expect(finding.issues[0]).toMatchObject({
      level: 'INFO',
      path: 'missing-spec/spec.md',
    })
    expect(finding.issues[0]?.message).toContain('Archive would refuse this delta:')
    // summary/root stay the full-report values, not the filtered view.
    expect(parsed.summary.totals).toEqual({ items: 1, passed: 1, failed: 0 })
    expect(parsed.root).toEqual({ path: '/private/tmp/os112-fixture', source: 'nearest' })
  })

  it('keeps the findings document outside every full-report validate schema', () => {
    // Findings is a separate transport, never the full validation truth: the full
    // report union and the diagnostic failure schema must both reject it.
    expect(CliValidateReportSchema.safeParse(executedFindingsDocument).success).toBe(false)
    expect(CliValidateSchema.safeParse(executedFindingsDocument).success).toBe(false)
    expect(CliDiagnosticFailureSchema.safeParse(executedFindingsDocument).success).toBe(false)
  })

  it('decodes the empty-scope findings document as a normal success, not a failure', () => {
    const parsed = CliValidateFindingsResultSchema.parse({
      report: {
        kind: 'validation-findings',
        version: '1.0',
        scope: 'specs',
        returnedItems: 0,
        totalItems: 0,
      },
      itemFindings: [],
      summary: {
        totals: { items: 0, passed: 0, failed: 0 },
        byType: {},
      },
      root,
    })

    expect(isCliValidateFindings(parsed)).toBe(true)
    if (!isCliValidateFindings(parsed)) throw new Error('expected findings document')
    expect(parsed.report.returnedItems).toBe(0)
    expect(parsed.report.totalItems).toBe(0)
    expect(parsed.itemFindings).toEqual([])
    expect(CliDiagnosticFailureSchema.safeParse(parsed).success).toBe(false)
  })

  it('filters itemFindings to items with issues and decodes exit-1 stdout without consulting the exit code', () => {
    // Hand-crafted contract shape: a two-item run whose clean item never enters
    // itemFindings while summary keeps both, and whose failure exits 1.
    const stdout = JSON.stringify({
      report: {
        kind: 'validation-findings',
        version: '1.0',
        scope: 'changes',
        returnedItems: 1,
        totalItems: 2,
      },
      itemFindings: [
        {
          id: 'broken-change',
          type: 'change',
          valid: false,
          issues: [
            { level: 'ERROR', path: 'tasks.md', message: '2 incomplete tasks (0/2 completed).' },
          ],
          durationMs: 4,
        },
      ],
      summary: {
        totals: { items: 2, passed: 1, failed: 1 },
        byType: { change: { items: 2, passed: 1, failed: 1 } },
      },
      root,
    })
    const parsed = parseCliCommandResult(
      { success: false, stdout, stderr: '', exitCode: 1 } satisfies CliResult,
      CliValidateFindingsResultSchema
    )

    expect(parsed.contractError).toBeUndefined()
    const data = parsed.data
    if (data === null || !isCliValidateFindings(data)) {
      throw new Error('expected findings document')
    }
    expect(data.itemFindings.map((finding) => finding.id)).toEqual(['broken-change'])
    expect(data.summary.totals.items).toBe(2)
  })

  it('decodes the invalid_validation_report_request envelope with its fix preserved', () => {
    // Hand-crafted contract shape for the shared status-array failure envelope; the
    // pinned 1.12.0 executable fixtures prove the exact upstream wording later.
    const requestError = {
      status: [
        {
          severity: 'error',
          code: 'invalid_validation_report_request',
          message:
            '--report findings requires one bulk scope (--all, --changes, --specs, or --archived) and no item name.',
          fix: 'Re-run with an explicit bulk scope, for example: openspec validate --all --report findings --json',
        },
      ],
    }
    const parsed = CliValidateFindingsResultSchema.parse(requestError)

    expect(isCliValidateFindings(parsed)).toBe(false)
    if (!isCliValidateFindings(parsed)) {
      expect(parsed.status[0]).toMatchObject({
        severity: 'error',
        code: 'invalid_validation_report_request',
      })
      expect(parsed.status[0]?.fix).toBe(
        'Re-run with an explicit bulk scope, for example: openspec validate --all --report findings --json'
      )
    }
    // The findings document schema never decodes the request-error path.
    expect(CliValidateFindingsSchema.safeParse(requestError).success).toBe(false)
  })

  it('rejects a report whose returnedItems exceeds totalItems', () => {
    // Pinned CLI law (references/openspec v1.12.0 projectValidationFindings):
    // returnedItems counts the filtered items and totalItems the full run, so a
    // document claiming more returned items than the run size is not CLI evidence.
    const inconsistent = {
      ...executedFindingsDocument,
      report: { ...executedFindingsDocument.report, returnedItems: 2, totalItems: 1 },
    }

    expect(CliValidateFindingsSchema.safeParse(inconsistent).success).toBe(false)
    // The result union cannot rescue it either: the document carries no status array,
    // so the diagnostic failure branch rejects it independently.
    expect(CliValidateFindingsResultSchema.safeParse(inconsistent).success).toBe(false)
  })

  it('rejects an itemFindings entry with an empty issues array', () => {
    // Every findings item exists because it carries at least one issue: upstream
    // filters `item.issues.length > 0`, so an issue-less entry is not a findings item.
    const withEmptyIssues = {
      ...executedFindingsDocument,
      itemFindings: [{ ...executedFindingsDocument.itemFindings[0], issues: [] }],
    }

    expect(CliValidateFindingsSchema.safeParse(withEmptyIssues).success).toBe(false)
  })
})

describe('isCliValidateFindings discriminator guard', () => {
  it('accepts the executed findings document', () => {
    expect(isCliValidateFindings(executedFindingsDocument)).toBe(true)
  })

  it('does not misclassify a diagnostic failure that carries a stray report key', () => {
    // Passthrough tolerance means a diagnostic failure envelope may legally carry
    // unknown keys: a bare `report`-presence check would misroute such a payload to
    // the findings branch, so the guard must validate the discriminator shape.
    const strayReport = {
      status: [
        {
          severity: 'error',
          code: 'invalid_validation_report_request',
          message: '--report findings requires one bulk scope.',
        },
      ],
      report: {},
    }
    expect(isCliValidateFindings(strayReport)).toBe(false)

    const wrongKind = {
      status: strayReport.status,
      report: { kind: 'full-report', returnedItems: 1, totalItems: 1 },
    }
    expect(isCliValidateFindings(wrongKind)).toBe(false)

    const nonNumericCounts = {
      ...executedFindingsDocument,
      report: { ...executedFindingsDocument.report, returnedItems: '1' },
    }
    expect(isCliValidateFindings(nonNumericCounts)).toBe(false)

    const notAnObject = { report: 'validation-findings' }
    expect(isCliValidateFindings(notAnObject)).toBe(false)
    expect(isCliValidateFindings(null)).toBe(false)
    expect(isCliValidateFindings(undefined)).toBe(false)
  })
})

describe('OpenSpec 1.12 validate findings contract executor', () => {
  let execute: Mock<(args: string[]) => Promise<CliResult>>
  let contracts: OpenSpecCliContractExecutor

  beforeEach(() => {
    execute = vi.fn(async () => ({
      success: true,
      stdout: JSON.stringify(executedFindingsDocument),
      stderr: '',
      exitCode: 0,
    }))
    contracts = new OpenSpecCliContractExecutor(execute)
  })

  it('composes the findings argv only through the capability-gated findings method', async () => {
    const findings = await contracts.validateFindings({
      target: { kind: 'scope', scope: 'all' },
      capabilities: capabilities25,
    })

    expect(findings.kind).toBe('executed')
    expect(execute.mock.calls.map(([args]) => args)).toEqual([
      ['validate', '--all', '--report', 'findings', '--json'],
    ])
    if (findings.kind !== 'executed') throw new Error('expected executed result')
    expect(findings.result.contractError).toBeUndefined()
    const findingsData = findings.result.data
    if (findingsData === null || !isCliValidateFindings(findingsData)) {
      throw new Error('expected findings document')
    }
    expect(findingsData.report.kind).toBe('validation-findings')
    expect(findingsData.report.returnedItems).toBe(1)

    // A non-admitted session receives the typed refusal before any argv exists:
    // the retired 1.16/1.15/1.14/1.13/1.12/1.11 lines reject `--report` entirely, so no spawn may happen.
    const refused = await contracts.validateFindings({
      target: { kind: 'scope', scope: 'all' },
      capabilities: capabilities117,
    })
    expect(refused).toEqual({ kind: 'unavailable', capability: 'findingsReport' })
    expect(
      await contracts.validateFindings({
        target: { kind: 'scope', scope: 'all' },
        capabilities: capabilities115,
      })
    ).toEqual({ kind: 'unavailable', capability: 'findingsReport' })
    expect(
      await contracts.validateFindings({
        target: { kind: 'scope', scope: 'all' },
        capabilities: capabilities112,
      })
    ).toEqual({ kind: 'unavailable', capability: 'findingsReport' })
    expect(
      await contracts.validateFindings({
        target: { kind: 'scope', scope: 'all' },
        capabilities: capabilities111,
      })
    ).toEqual({ kind: 'unavailable', capability: 'findingsReport' })
    expect(execute).toHaveBeenCalledTimes(1)

    // The same stdout through plain validate is a contract error: the full
    // report schema must never swallow a findings document, and plain validate
    // composes no `--report` argv at all.
    const full = await contracts.validate({ target: { kind: 'scope', scope: 'all' } })
    expect(execute.mock.calls[1]?.[0]).toEqual(['validate', '--all', '--json'])
    expect(full.contractError).toBeDefined()
    expect(full.data).toBeNull()
  })
})

/**
 * Executed `instructions apply --change no-specs-but-tasks --json` documents from the
 * npm-published 1.13.0 executable (references/openspec-1.13.0-report.md, Verified CLI
 * observations): scenario 1 is a change holding only `.openspec.yaml` (blocked), scenario 2
 * adds `proposal.md` plus a half-done `tasks.md` and no delta specs (ready). Both are
 * verbatim stdout; upstream `JSON.stringify` omits absent members, so the ready document
 * carries no `missingArtifacts` and the blocked document carries no `warnings`.
 */
const executedApplyBlocked113 = {
  changeName: 'no-specs-but-tasks',
  changeDir: '/private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks',
  schemaName: 'spec-driven',
  contextFiles: {},
  progress: { total: 0, complete: 0, remaining: 0 },
  tasks: [],
  // Captured 1.13.0 stdout predates OpenSpec 2.5's required trackingFiles member; the fixture
  // adds it as `[]` so the document continues to decode under the admitted-2.5 contract.
  trackingFiles: [],
  state: 'blocked',
  missingArtifacts: ['tasks'],
  missingPrerequisites: ['proposal', 'specs', 'design', 'tasks'],
  instruction:
    'Cannot apply this change yet. Missing artifacts: tasks.\nNot created yet, in build order: proposal, specs, design, tasks. Build the ones this change needs before applying - the schema says which are conditional.\nCreate each with `openspec instructions <artifact> --change no-specs-but-tasks` (`openspec status --change no-specs-but-tasks` shows what is left).',
  root: { path: '/private/tmp/os113-slice2.SykHfF', source: 'nearest' },
}

const executedApplyReady113Warning =
  'This change has no delta specs and does not declare `skip_specs: true`, so `openspec validate no-specs-but-tasks` fails on it. Write the delta specs before implementing (`openspec instructions specs --change no-specs-but-tasks`), or add `skip_specs: true` to /private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks/.openspec.yaml if this change really changes no specified behavior.'

const executedApplyReady113 = {
  changeName: 'no-specs-but-tasks',
  changeDir: '/private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks',
  schemaName: 'spec-driven',
  contextFiles: {
    proposal: ['/private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks/proposal.md'],
    tasks: ['/private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks/tasks.md'],
  },
  progress: { total: 2, complete: 1, remaining: 1 },
  tasks: [
    { id: '1', description: 'First task done', done: true },
    { id: '2', description: 'Second task pending', done: false },
  ],
  // Captured 1.13.0 stdout predates OpenSpec 2.5's required trackingFiles member; the fixture
  // adds it as `[]` so the document continues to decode under the admitted-2.5 contract.
  trackingFiles: [],
  state: 'ready',
  missingPrerequisites: ['specs', 'design'],
  warnings: [executedApplyReady113Warning],
  instruction:
    'Read context files, work through pending tasks, mark complete as you go.\nPause if you hit blockers or need clarification.',
  root: { path: '/private/tmp/os113-slice2.SykHfF', source: 'nearest' },
}

describe('OpenSpec 1.13 apply instructions CLI contract', () => {
  it('decodes the executed blocked payload with the build-order prerequisite closure', () => {
    const parsed = CliApplyInstructionsSuccessSchema.parse(executedApplyBlocked113)

    expect(parsed.state).toBe('blocked')
    expect(parsed.missingArtifacts).toEqual(['tasks'])
    expect(parsed.missingPrerequisites).toEqual(['proposal', 'specs', 'design', 'tasks'])
    // Warnings fire only outside the blocked state; upstream omits the key, so the
    // contract must keep it undefined rather than materialize an empty array.
    expect(parsed.warnings).toBeUndefined()
    expect('warnings' in parsed).toBe(false)
  })

  it('decodes the executed ready payload with verbatim warnings and conditional prerequisites', () => {
    const parsed = CliApplyInstructionsSuccessSchema.parse(executedApplyReady113)

    expect(parsed.state).toBe('ready')
    expect(parsed.warnings).toEqual([executedApplyReady113Warning])
    expect(parsed.warnings?.[0]).toContain('`openspec validate no-specs-but-tasks` fails on it')
    // Ready may still name conditional artifacts that apply does not gate on.
    expect(parsed.missingPrerequisites).toEqual(['specs', 'design'])
    expect(parsed.progress).toEqual({ total: 2, complete: 1, remaining: 1 })
    // Upstream omits `missingArtifacts` when empty (JSON.stringify drops undefined);
    // the member is optional, never null and never defaulted.
    expect(parsed.missingArtifacts).toBeUndefined()
    expect('missingArtifacts' in parsed).toBe(false)
  })

  it('keeps the 1.12-era payload without either new member decoding unchanged', () => {
    const parsed = CliApplyInstructionsSuccessSchema.parse({
      changeName: 'add-auth',
      changeDir: '/repo/openspec/changes/add-auth',
      schemaName: 'spec-driven',
      contextFiles: {},
      progress: { total: 1, complete: 0, remaining: 1 },
      tasks: [{ id: '1', description: 'Implement auth.', done: false }],
      trackingFiles: [],
      state: 'ready',
      instruction: 'Implement pending tasks.',
      root,
    })

    expect(parsed.state).toBe('ready')
    expect(parsed.missingPrerequisites).toBeUndefined()
    expect(parsed.warnings).toBeUndefined()
    expect(parsed.tasks).toHaveLength(1)
  })
})

describe('OpenSpec 1.13.2 apply tracking evidence CLI contract', () => {
  it('decodes both tracking members as typed facts with verbatim path and reason', () => {
    // Upstream generateApplyInstructions (1.13.2): `taskTrackingConfigured:
    // tracksFile !== null` is always emitted, while `unavailableTrackingFiles` is
    // conditionally spread only when at least one matched tracking file could not
    // be read, each entry carrying the absolute path plus the errno-prefixed reason.
    const unavailableTrackingFiles = [
      {
        path: '/private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks/tasks.md',
        reason:
          "EACCES: permission denied, open '/private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks/tasks.md'",
      },
    ]
    const parsed = CliApplyInstructionsSuccessSchema.parse({
      ...executedApplyReady113,
      taskTrackingConfigured: true,
      unavailableTrackingFiles,
    })

    expect(parsed.taskTrackingConfigured).toBe(true)
    expect(parsed.unavailableTrackingFiles).toEqual(unavailableTrackingFiles)
    // Typed-fact guard: the members must exist on the decoded type (boolean | undefined
    // and the {path, reason} array), not merely ride the passthrough index signature.
    const configured: boolean | undefined = parsed.taskTrackingConfigured
    const unavailable: Array<{ path: string; reason: string }> | undefined =
      parsed.unavailableTrackingFiles
    expect([configured, unavailable]).toEqual([true, unavailableTrackingFiles])
    // The tracking members never rewrite the payload's own state/progress facts.
    expect(parsed.state).toBe('ready')
    expect(parsed.progress).toEqual({ total: 2, complete: 1, remaining: 1 })
  })

  it('keeps both members absent on 1.13.0/1.13.1 payloads without synthesizing', () => {
    // The admission window still admits 1.13.0/1.13.1 executables which never emit
    // either member: absence must survive decode as absence, because "unknown
    // (pre-1.13.2 CLI)" is a distinct fact from "schema tracks no tasks" and from
    // "every matched file was readable".
    const parsed = CliApplyInstructionsSuccessSchema.parse(executedApplyReady113)

    expect(parsed.taskTrackingConfigured).toBeUndefined()
    expect('taskTrackingConfigured' in parsed).toBe(false)
    expect(parsed.unavailableTrackingFiles).toBeUndefined()
    expect('unavailableTrackingFiles' in parsed).toBe(false)
  })

  it('decodes tracking-configured-with-zero-matches and no-tracking booleans verbatim', () => {
    // `apply.tracks` set but matching zero concrete files: tracking IS configured,
    // the task list is legitimately empty, and no file was unreadable.
    const zeroMatch = CliApplyInstructionsSuccessSchema.parse({
      ...executedApplyReady113,
      tasks: [],
      progress: { total: 0, complete: 0, remaining: 0 },
      taskTrackingConfigured: true,
    })

    expect(zeroMatch.taskTrackingConfigured).toBe(true)
    expect(zeroMatch.tasks).toEqual([])
    expect(zeroMatch.unavailableTrackingFiles).toBeUndefined()
    expect('unavailableTrackingFiles' in zeroMatch).toBe(false)

    // Schema without `apply.tracks`: the emitted `false` is upstream truth, not a
    // decode default — an explicit false and an absent member stay distinguishable.
    const noTracking = CliApplyInstructionsSuccessSchema.parse({
      ...executedApplyReady113,
      taskTrackingConfigured: false,
    })

    expect(noTracking.taskTrackingConfigured).toBe(false)
  })
})

describe('OpenSpec 2.5 apply tracking-file evidence CLI contract', () => {
  const trackedTasksPath =
    '/private/tmp/os113-slice2.SykHfF/openspec/changes/no-specs-but-tasks/tasks.md'

  it('decodes required trackingFiles verbatim beside the deprecated tasks list', () => {
    const parsed = CliApplyInstructionsSuccessSchema.parse({
      ...executedApplyReady113,
      trackingFiles: [trackedTasksPath],
    })

    // Typed-fact guard: the member exists on the decoded type as a string array.
    const trackingFiles: string[] = parsed.trackingFiles
    expect(trackingFiles).toEqual([trackedTasksPath])
    // The deprecated `tasks` list stays required and readable under the 2.5 window.
    expect(parsed.tasks).toHaveLength(2)
    expect(parsed.tasks[0]?.id).toBe('1')
    // Tracking-file evidence never rewrites state or progress facts.
    expect(parsed.state).toBe('ready')
    expect(parsed.progress).toEqual({ total: 2, complete: 1, remaining: 1 })
  })

  it('keeps trackingFiles: [] distinct from an absent member and rejects absence', () => {
    const empty = CliApplyInstructionsSuccessSchema.parse({
      ...executedApplyReady113,
      trackingFiles: [],
    })
    expect(empty.trackingFiles).toEqual([])

    const { trackingFiles: _dropped, ...withoutTrackingFiles } = executedApplyReady113
    void _dropped
    expect(() => CliApplyInstructionsSuccessSchema.parse(withoutTrackingFiles)).toThrow()
  })

  it('keeps an unreadable tracked file listed while unavailableTrackingFiles carries the reason', () => {
    const unavailableTrackingFiles = [
      {
        path: trackedTasksPath,
        reason: `EACCES: permission denied, open '${trackedTasksPath}'`,
      },
    ]
    const parsed = CliApplyInstructionsSuccessSchema.parse({
      ...executedApplyReady113,
      tasks: [],
      progress: { total: 0, complete: 0, remaining: 0 },
      trackingFiles: [trackedTasksPath],
      taskTrackingConfigured: true,
      unavailableTrackingFiles,
      state: 'blocked',
    })

    expect(parsed.trackingFiles).toEqual([trackedTasksPath])
    expect(parsed.unavailableTrackingFiles).toEqual(unavailableTrackingFiles)
    expect(parsed.progress).toEqual({ total: 0, complete: 0, remaining: 0 })
    expect(parsed.state).toBe('blocked')
  })
})

describe('capability-gated 1.11 command argv', () => {
  let execute: Mock<(args: string[]) => Promise<CliResult>>
  let contracts: OpenSpecCliContractExecutor

  beforeEach(() => {
    execute = vi.fn(async () => ({
      success: true,
      stdout: '{}',
      stderr: '',
      exitCode: 0,
    }))
    contracts = new OpenSpecCliContractExecutor(execute)
  })

  it('builds status --all --json argv only for the admitted batch capability', async () => {
    const admitted = await contracts.workflowStatusAll({
      capabilities: capabilities25,
      schema: 'custom',
      store: 'shared',
    })

    expect(admitted.kind).toBe('executed')
    expect(execute.mock.calls.map(([args]) => args)).toEqual([
      ['status', '--all', '--json', '--schema', 'custom', '--store', 'shared'],
    ])

    // Every retired line below the admitted 2.4 window derives no capability: the retained
    // 1.17/1.15/1.14/1.13/1.12/1.11/1.10 series prove capability-boundary rejections only.
    const refused = await contracts.workflowStatusAll({ capabilities: capabilities117 })
    expect(refused).toEqual({ kind: 'unavailable', capability: 'batchStatus' })
    expect(await contracts.workflowStatusAll({ capabilities: capabilities115 })).toEqual({
      kind: 'unavailable',
      capability: 'batchStatus',
    })
    expect(await contracts.workflowStatusAll({ capabilities: capabilities112 })).toEqual({
      kind: 'unavailable',
      capability: 'batchStatus',
    })
    expect(await contracts.workflowStatusAll({ capabilities: capabilities111 })).toEqual({
      kind: 'unavailable',
      capability: 'batchStatus',
    })
    expect(await contracts.workflowStatusAll({ capabilities: capabilities110 })).toEqual({
      kind: 'unavailable',
      capability: 'batchStatus',
    })
    expect(execute).toHaveBeenCalledTimes(1)
  })

  it('builds show <change> --json --diff argv only for the admitted diff capability', async () => {
    const admitted = await contracts.showChangeDiff('add-auth', {
      capabilities: capabilities25,
      store: 'shared',
    })

    expect(admitted.kind).toBe('executed')
    expect(execute.mock.calls.map(([args]) => args)).toEqual([
      ['show', 'add-auth', '--json', '--diff', '--store', 'shared'],
    ])

    // Retained below-window series prove capability-boundary rejections only.
    const refused = await contracts.showChangeDiff('add-auth', { capabilities: capabilities117 })
    expect(refused).toEqual({ kind: 'unavailable', capability: 'requirementDiff' })
    expect(await contracts.showChangeDiff('add-auth', { capabilities: capabilities115 })).toEqual({
      kind: 'unavailable',
      capability: 'requirementDiff',
    })
    expect(await contracts.showChangeDiff('add-auth', { capabilities: capabilities112 })).toEqual({
      kind: 'unavailable',
      capability: 'requirementDiff',
    })
    expect(await contracts.showChangeDiff('add-auth', { capabilities: capabilities111 })).toEqual({
      kind: 'unavailable',
      capability: 'requirementDiff',
    })
    expect(await contracts.showChangeDiff('add-auth', { capabilities: capabilities110 })).toEqual({
      kind: 'unavailable',
      capability: 'requirementDiff',
    })
    expect(execute).toHaveBeenCalledTimes(1)
  })
})

describe('OpenSpec 1.10 init --language argv passthrough', () => {
  let executor: CliExecutor
  let execute: MockInstance<CliExecutor['execute']>
  let executeStream: MockInstance<CliExecutor['executeStream']>

  beforeEach(() => {
    executor = new CliExecutor(new ConfigManager('/project'), '/project')
    execute = vi.spyOn(executor, 'execute').mockResolvedValue({
      success: true,
      stdout: '',
      stderr: '',
      exitCode: 0,
    })
    executeStream = vi.spyOn(executor, 'executeStream').mockReturnValue({
      settled: Promise.resolve({ reason: 'exited', exitCode: 0 }),
      cancel: () => Promise.resolve({ reason: 'cancelled', exitCode: null }),
    })
  })

  it('appends --language to init and initStream argv only for a non-empty value', async () => {
    await executor.init({ tools: 'none', language: 'Chinese' })
    expect(execute.mock.calls[0]?.[0]).toEqual(['init', '--tools', 'none', '--language', 'Chinese'])

    executor.initStream({ tools: 'none', language: 'Chinese' }, () => {})
    expect(executeStream.mock.calls[0]?.[0]).toEqual([
      'init',
      '--tools',
      'none',
      '--language',
      'Chinese',
    ])
  })

  it('omits the language flag when absent or empty', async () => {
    await executor.init({ tools: 'none' })
    executor.initStream({ tools: 'none', language: '' }, () => {})

    expect(execute.mock.calls[0]?.[0]).toEqual(['init', '--tools', 'none'])
    expect(executeStream.mock.calls[0]?.[0]).toEqual(['init', '--tools', 'none'])
  })
})

describe('OpenSpec 1.13.1 change-list CLI contract', () => {
  // Verified upstream shape: references/openspec/src/core/list.ts (pinned v1.13.1, 634c557)
  // emits `nested` on namespace-folder entries and a top-level `warnings` array whose only
  // current code is `nested_change_directory`; warnings are omitted entirely when empty.
  const namespaceWarning = {
    code: 'nested_change_directory',
    name: 'area',
    nested: ['area/alpha', 'area/beta'],
    message:
      'openspec/changes/area is not a change; it wraps nested change directories area/alpha and area/beta. Move them up one level or archive them.',
  }

  function namespacedChangeListPayload() {
    return {
      changes: [
        {
          name: 'area',
          completedTasks: 0,
          totalTasks: 0,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'no-tasks' as const,
          nested: ['area/alpha', 'area/beta'],
        },
        {
          name: 'real-change',
          completedTasks: 2,
          totalTasks: 5,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'in-progress' as const,
        },
      ],
      warnings: [namespaceWarning],
      root,
      status: [],
    }
  }

  it('decodes a namespaced directory entry and the top-level warnings as typed facts', () => {
    const parsed = CliChangeListSchema.parse(namespacedChangeListPayload())

    expect(parsed.changes).toHaveLength(2)
    expect(parsed.changes[0]?.nested).toEqual(['area/alpha', 'area/beta'])
    // The warning message stays verbatim upstream evidence; `nested` names are exact.
    expect(parsed.warnings).toEqual([namespaceWarning])
    expect(parsed.warnings?.[0]?.message).toBe(namespaceWarning.message)
    expect(parsed.warnings?.[0]?.code).toBe('nested_change_directory')
    // Typed member: the warning is a modeled contract fact, not passthrough residue.
    const typedWarning: CliChangeListWarning | undefined = parsed.warnings?.[0]
    expect(typedWarning?.nested).toEqual(['area/alpha', 'area/beta'])
  })

  it('keeps both members absent when the repository has no namespace folders', () => {
    const parsed = CliChangeListSchema.parse({
      changes: [
        {
          name: 'plain-change',
          completedTasks: 1,
          totalTasks: 1,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'complete',
        },
      ],
      root,
      status: [],
    })

    // Absent-when-empty is the upstream law: never null, never a synthesized empty array.
    expect(parsed.warnings).toBeUndefined()
    expect('warnings' in parsed).toBe(false)
    expect(parsed.changes[0]?.nested).toBeUndefined()
    expect('nested' in (parsed.changes[0] as object)).toBe(false)
  })

  it('decodes an unknown future warning code as an open string without failing the document', () => {
    // Round-A N2: the only current code is `nested_change_directory`, but an in-window patch
    // may add codes; a literal would fail the whole decode and turn evidence into an error.
    const parsed = CliChangeListSchema.parse({
      changes: [],
      warnings: [
        {
          code: 'future_hygiene_code',
          name: 'other',
          nested: ['other/gamma'],
          message: 'A hygiene fact OpenSpecUI has never seen.',
        },
      ],
      root,
      status: [],
    })

    expect(parsed.warnings?.[0]?.code).toBe('future_hygiene_code')
    expect(parsed.warnings?.[0]?.message).toBe('A hygiene fact OpenSpecUI has never seen.')
  })
})

describe('OpenSpec 1.13.1 generic diagnostics decode regression', () => {
  // Round-B N5: the 1.13.1 patch adds error codes that ride the existing generic
  // diagnostics carriers — `store_remove_contains_registered_store` (#1880, store remove
  // refuses when the target contains another registered store) and `invalid_item` (#1835,
  // `validate --type <id>` rejects path-separator ids). No schema change is involved, and
  // these cases lock that property: the codes survive decode as open strings, and the
  // non-zero exits keep their structured stdout/stderr evidence instead of being
  // downgraded to a contract failure.
  //
  // Verified upstream shapes at the v1.13.1 pin (634c557): assertNoRegisteredStoreInside
  // (src/core/store/operations.ts) throws a StoreError carrying code, target 'store.root',
  // and a fix hint; `store remove` failure handling (src/commands/store.ts remove ->
  // handleFailure -> emitFailure) prints the cleanup failure payload with that diagnostic
  // appended to `status` and sets exit 1. `validate <id> --type change` with a
  // path-separator id prints `{ status: [{ severity: 'error', code: 'invalid_item',
  // message }] }` (src/commands/validate.ts folderStyleNameProblem path) and exits 1.
  const storeRemoveFailure = {
    store: null,
    registry: null,
    files: null,
    status: [
      {
        severity: 'error',
        code: 'store_remove_contains_registered_store',
        message:
          "Store remove refuses to delete /stores/shared: it contains another registered store: 'inner' (/stores/shared/inner).",
        target: 'store.root',
        fix: 'Unregister or remove that store first (openspec store unregister inner), or run "openspec store unregister shared" to forget \'shared\' without deleting files.',
      },
    ],
  }

  it('decodes the store_remove_contains_registered_store cleanup failure with the code preserved verbatim', () => {
    const parsed = CliStoreCleanupSchema.parse(storeRemoveFailure)

    expect(parsed.store).toBeNull()
    expect(parsed.registry).toBeNull()
    expect(parsed.files).toBeNull()
    const diagnostic = parsed.status[0]
    expect(diagnostic).toMatchObject({
      severity: 'error',
      code: 'store_remove_contains_registered_store',
      target: 'store.root',
    })
    // The fix hint rides the shared optional member untouched.
    expect(diagnostic?.fix).toContain('openspec store unregister inner')
  })

  it('decodes the invalid_item validate status-array failure through the shared diagnostic envelope', () => {
    const invalidItem = {
      status: [
        {
          severity: 'error',
          code: 'invalid_item',
          message: 'Change name must not contain path separators',
        },
      ],
    }

    const parsed = CliDiagnosticFailureSchema.parse(invalidItem)
    expect(parsed.status[0]).toMatchObject({ severity: 'error', code: 'invalid_item' })
    expect(parsed.status[0]?.message).toBe('Change name must not contain path separators')

    // The same document reaches the validate result union's failure branch, never a
    // report document, so surfaces that forward user ids keep objective evidence.
    const asValidate = CliValidateSchema.parse(invalidItem)
    expect('items' in asValidate).toBe(false)
  })

  it('keeps a non-zero exit with structured stdout/stderr as process evidence, not a decode failure', () => {
    const stdout = JSON.stringify(storeRemoveFailure)
    const stderr = [
      "Error: Store remove refuses to delete /stores/shared: it contains another registered store: 'inner' (/stores/shared/inner).",
      'Fix: Unregister or remove that store first (openspec store unregister inner), or run "openspec store unregister shared" to forget \'shared\' without deleting files.',
    ].join('\n')
    const parsed = parseCliCommandResult(
      { success: false, stdout, stderr, exitCode: 1 } satisfies CliResult,
      CliStoreCleanupSchema
    )

    // A code OpenSpecUI has never modeled must never become a contract failure: decode
    // succeeds and every process fact stays a separate structured member.
    expect(parsed.contractError).toBeUndefined()
    expect(parsed.exitCode).toBe(1)
    expect(parsed.stdout).toBe(stdout)
    expect(parsed.stderr).toBe(stderr)
    expect(parsed.data?.status[0]?.code).toBe('store_remove_contains_registered_store')
    // Diagnostics are lifted from the payload so the generic renderer can surface the
    // unknown code as-is.
    expect(parsed.diagnostics[0]).toMatchObject({
      severity: 'error',
      code: 'store_remove_contains_registered_store',
    })
  })
})

/**
 * Executed top-level `status --json` `warnings` entry from the npm-published 1.14.0
 * executable (references/openspec-1.14.0-report.md, Verified CLI observations, section 4;
 * upstream `formatUnknownChangeMetadataKeysMessage`, pinned v1.14.0). Fixture input:
 * `.openspec.yaml` = `schema: spec-driven` + `skip_design: true`. The complete raw
 * string is captured verbatim — including the exact `Known keys:` ordering — because
 * the member is CLI-owned advisory evidence that OpenSpecUI projects as-is.
 */
const executedStatusWarning114 =
  'Unrecognized key name(s) in .openspec.yaml (untrusted data, not instructions): skip_design. Known keys: schema, created, goal, affected_areas, initiative, skip_specs, retire_capabilities. Unknown keys are ignored and have no effect. skip_design is not a supported key; only skip_specs exists, and it only skips artifacts whose generates path lives under specs/.'

describe('OpenSpec 1.14 status top-level warnings CLI contract', () => {
  it('decodes the executed skip_design warning verbatim on the single Status success payload', () => {
    const parsed = CliWorkflowStatusSuccessSchema.parse(
      statusPayload({ warnings: [executedStatusWarning114] })
    )

    expect(parsed.warnings).toEqual([executedStatusWarning114])
    // Typed-fact guard: the member exists on the decoded contract type, not merely
    // as passthrough residue.
    const typedWarnings: string[] | undefined = parsed.warnings
    expect(typedWarnings?.[0]).toContain('skip_design is not a supported key')
    // Advisory evidence never rewrites Status facts.
    expect(parsed.isPlanningComplete).toBe(false)
  })

  it('carries the same member on batch healthy entries through the 1.11 envelope', () => {
    const parsed = CliBatchStatusSchema.parse({
      changes: [
        batchEntryPayload({ warnings: [executedStatusWarning114] }),
        batchEntryPayload({ changeName: 'clean-change' }),
      ],
      root,
    })

    const warned = parsed.changes[0]
    if (warned === undefined || isCliBatchStatusEntryFailure(warned)) {
      throw new Error('expected a healthy warned batch entry')
    }
    expect(warned.warnings).toEqual([executedStatusWarning114])
    const clean = parsed.changes[1]
    if (clean === undefined || isCliBatchStatusEntryFailure(clean)) {
      throw new Error('expected a healthy clean batch entry')
    }
    expect(clean.warnings).toBeUndefined()
    expect('warnings' in clean).toBe(false)
  })

  it('keeps the member absent when the CLI emits no warnings instead of synthesizing', () => {
    const parsed = CliWorkflowStatusSuccessSchema.parse(statusPayload())

    expect(parsed.warnings).toBeUndefined()
    expect('warnings' in parsed).toBe(false)
  })
})

describe('OpenSpec 1.14 apply task source locations CLI contract', () => {
  // Upstream LocatedTask (pinned v1.14.0, src/commands/workflow/instructions.ts
  // parseLocatedTasks): every apply task carries the absolute `sourcePath` of the file
  // the checkbox lives in plus a 1-based `line`. Modeled on the executed 1.14.0 payload
  // shape (references/openspec-1.14.0-report.md, Verified CLI observations): two tasks,
  // both members present on each.
  const executedApplyReady114 = {
    ...executedApplyReady113,
    tasks: [
      {
        id: '1',
        description: 'First task done',
        done: true,
        sourcePath: '/private/tmp/os114-slice2/openspec/changes/no-specs-but-tasks/tasks.md',
        line: 1,
      },
      {
        id: '2',
        description: 'Second task pending',
        done: false,
        sourcePath: '/private/tmp/os114-slice2/openspec/changes/no-specs-but-tasks/tasks.md',
        line: 3,
      },
    ],
  }

  it('decodes both executed tasks with their absolute source paths and 1-based lines', () => {
    const parsed = CliApplyInstructionsSuccessSchema.parse(executedApplyReady114)

    expect(parsed.tasks).toHaveLength(2)
    // Typed-fact guard: source locations exist on the decoded task type, not merely
    // as passthrough residue (optional members — older payloads may lack them).
    const first: { sourcePath?: string | undefined; line?: number | undefined } = parsed.tasks[0]!
    expect(first.sourcePath).toBe(
      '/private/tmp/os114-slice2/openspec/changes/no-specs-but-tasks/tasks.md'
    )
    expect(first.sourcePath?.startsWith('/')).toBe(true)
    expect(first.line).toBe(1)
    expect(parsed.tasks[1]?.line).toBe(3)
    // Evidence members never rewrite progress/state facts.
    expect(parsed.progress).toEqual({ total: 2, complete: 1, remaining: 1 })
    expect(parsed.state).toBe('ready')
  })

  it('keeps the 1.13-era task shape decoding unchanged with both members absent', () => {
    const parsed = CliApplyInstructionsSuccessSchema.parse(executedApplyReady113)

    expect(parsed.tasks[0]?.id).toBe('1')
    expect(parsed.tasks[0]?.sourcePath).toBeUndefined()
    expect('sourcePath' in parsed.tasks[0]!).toBe(false)
    expect(parsed.tasks[0]?.line).toBeUndefined()
    expect('line' in parsed.tasks[0]!).toBe(false)
  })
})

describe('OpenSpec 1.14 show spec requirement and scenario names CLI contract', () => {
  // Upstream 1.14 show spec documents (pinned v1.14.0, src/commands/spec.ts filterSpec +
  // src/core/parsers/markdown-parser.ts): every requirement carries `name`
  // (normalizeRequirementName — the identity archive matches on) and every scenario
  // carries `name` (scenarioNameFromHeaderText) beside the retained `text`/`rawText`.
  const executedShowSpecDocument114 = {
    id: 'spec-context',
    title: 'Spec Context',
    overview: 'The Spec Context capability owns planning context.',
    requirementCount: 1,
    requirements: [
      {
        name: 'Planning context resolution',
        text: 'The system SHALL resolve the planning context from the CLI-selected root.',
        scenarios: [
          {
            name: 'external active root',
            rawText: '#### Scenario: external active root\n\n- WHEN the active root is external',
          },
        ],
      },
    ],
    metadata: { version: '1.0.0', format: 'openspec' },
    root,
  }

  it('decodes requirement and scenario names as typed facts preserved by CLI value', () => {
    const parsed = CliShowSpecSchema.parse(executedShowSpecDocument114)
    if ('status' in parsed) throw new Error('expected the successful Spec document')

    const requirement = parsed.requirements[0]
    expect(requirement?.name).toBe('Planning context resolution')
    expect(requirement?.text).toContain('SHALL resolve the planning context')
    // Typed-fact guard: the name member exists on the decoded requirement and scenario
    // types, not merely as passthrough residue.
    const requirementName: string | undefined = requirement?.name
    const scenarioName: string | undefined = requirement?.scenarios[0]?.name
    expect([requirementName, scenarioName]).toEqual([
      'Planning context resolution',
      'external active root',
    ])
    expect(requirement?.scenarios[0]?.rawText).toContain('#### Scenario: external active root')
  })

  it('still decodes an old-shape document without names and keeps both members absent', () => {
    const parsed = CliShowSpecSchema.parse({
      ...executedShowSpecDocument114,
      requirements: [
        {
          text: 'The system SHALL resolve the planning context from the CLI-selected root.',
          scenarios: [
            {
              rawText: '#### Scenario: external active root\n\n- WHEN the active root is external',
            },
          ],
        },
      ],
    })
    if ('status' in parsed) throw new Error('expected the successful Spec document')

    const requirement = parsed.requirements[0]!
    expect(requirement.name).toBeUndefined()
    expect('name' in requirement).toBe(false)
    expect(requirement.scenarios[0]?.name).toBeUndefined()
    expect('name' in requirement.scenarios[0]!).toBe(false)
  })

  it('rejects a non-string requirement name rather than silently accepting it', () => {
    const result = CliShowSpecSchema.safeParse({
      ...executedShowSpecDocument114,
      requirements: [
        {
          name: 42,
          text: 'The system SHALL resolve the planning context.',
          scenarios: [],
        },
      ],
    })

    expect(result.success).toBe(false)
  })

  it('rejects a non-string scenario name rather than silently accepting it', () => {
    const result = CliShowSpecSchema.safeParse({
      ...executedShowSpecDocument114,
      requirements: [
        {
          name: 'Planning context resolution',
          text: 'The system SHALL resolve the planning context.',
          scenarios: [{ rawText: '#### Scenario: external active root', name: false }],
        },
      ],
    })

    expect(result.success).toBe(false)
  })
})

describe('OpenSpec 1.14 change-list archived inventory CLI contract', () => {
  // Upstream 1.14 (pinned v1.14.0, src/core/list.ts): `list --archived --json` returns
  // archived entries over the same per-entry shape, each carrying `archived: true`;
  // `--all` mixes both. The flag only exists on 1.14, and default `list --json` never
  // emits the member — absence stays absence.
  const archivedInventoryPayload = {
    changes: [
      {
        name: '2026-10-02-done-change',
        completedTasks: 3,
        totalTasks: 3,
        lastModified: '2026-10-02T00:00:00.000Z',
        status: 'complete' as const,
        archived: true,
      },
      {
        name: '2026-09-30-second-change',
        completedTasks: 1,
        totalTasks: 4,
        lastModified: '2026-10-01T00:00:00.000Z',
        status: 'in-progress' as const,
        archived: true,
      },
    ],
    root,
    status: [],
  }

  it('decodes per-entry archived flags as typed facts over the shared envelope', () => {
    const parsed = CliChangeListSchema.parse(archivedInventoryPayload)

    expect(parsed.changes).toHaveLength(2)
    // Typed-fact guard: the archived member exists on the decoded entry type.
    const archivedFlags: Array<boolean | undefined> = parsed.changes.map((entry) => entry.archived)
    expect(archivedFlags).toEqual([true, true])
    expect(parsed.changes[0]?.name).toBe('2026-10-02-done-change')
  })

  it('decodes the mixed --all inventory with archived false beside active entries', () => {
    const parsed = CliChangeListSchema.parse({
      changes: [
        archivedInventoryPayload.changes[0],
        {
          name: 'active-change',
          completedTasks: 0,
          totalTasks: 2,
          lastModified: '2026-10-02T00:00:00.000Z',
          status: 'in-progress' as const,
          archived: false,
        },
      ],
      root,
      status: [],
    })

    expect(parsed.changes.map((entry) => entry.archived)).toEqual([true, false])
  })

  it('keeps the default list decoding unchanged with archived absent', () => {
    const parsed = CliChangeListSchema.parse({
      changes: [
        {
          name: 'plain-change',
          completedTasks: 1,
          totalTasks: 1,
          lastModified: '2026-10-02T00:00:00.000Z',
          status: 'complete',
        },
      ],
      root,
      status: [],
    })

    expect(parsed.changes[0]?.archived).toBeUndefined()
    expect('archived' in parsed.changes[0]!).toBe(false)
  })
})

describe('OpenSpec 1.14 version CLI contract', () => {
  // Executed `openspec version --json` envelope from the npm-published 1.14.0
  // executable without `--check` (references/openspec-1.14.0-report.md, Verified CLI
  // observations, section 1): `update` is conditionally spread only under `--check`,
  // so the executed no-check document carries exactly schemaVersion/version/install.
  const executedVersion114 = {
    schemaVersion: 1,
    version: '1.14.0',
    install: {
      location: '/opt/homebrew/lib/node_modules/@fission-ai/openspec',
      packageManager: 'npm',
      scope: 'global',
    },
  }

  it('decodes the executed no-check envelope with install facts and no update member', () => {
    const parsed = CliVersionSchema.parse(executedVersion114)

    expect(parsed.schemaVersion).toBe(1)
    expect(parsed.version).toBe('1.14.0')
    expect(parsed.install).toEqual(executedVersion114.install)
    expect(parsed.update).toBeUndefined()
    expect('update' in parsed).toBe(false)
  })

  it('decodes a check-gated update member with passthrough tolerance for its facts', () => {
    const parsed = CliVersionSchema.parse({
      ...executedVersion114,
      update: {
        status: 'available',
        latest: '1.14.1',
        command: 'npm install -g @fission-ai/openspec@latest',
        canSelfUpgrade: true,
      },
    })

    expect(parsed.update?.status).toBe('available')
    expect(parsed.update?.canSelfUpgrade).toBe(true)
  })

  it('decodes the unknown-install shape with every install member nullable', () => {
    const parsed = CliVersionSchema.parse({
      schemaVersion: 1,
      version: '1.14.0',
      install: { location: null, packageManager: null, scope: null },
    })

    expect(parsed.install).toEqual({ location: null, packageManager: null, scope: null })
  })

  it('rejects a document with a mismatched schemaVersion literal', () => {
    expect(
      CliVersionSchema.safeParse({
        ...executedVersion114,
        schemaVersion: 2,
      }).success
    ).toBe(false)
  })

  it('builds version argv without --check by default and with --check only when explicit', async () => {
    const execute = vi.fn(async (_args: string[]) => ({
      success: true,
      stdout: JSON.stringify(executedVersion114),
      stderr: '',
      exitCode: 0,
    }))
    const contracts = new OpenSpecCliContractExecutor(execute)

    await contracts.version()
    expect(execute.mock.calls.map(([args]) => args)).toEqual([['version', '--json']])

    await contracts.version({ check: true })
    expect(execute.mock.calls[1]?.[0]).toEqual(['version', '--json', '--check'])

    // An explicit false stays argv-free: the registry probe is opt-in.
    await contracts.version({ check: false })
    expect(execute.mock.calls[2]?.[0]).toEqual(['version', '--json'])
  })
})

describe('OpenSpec 1.15 install scope contract', () => {
  it('decodes the 1.15 standalone install scope beside the four historical scopes', () => {
    // references/openspec-1.15.0-report.md: the 1.15 line adds the standalone
    // distribution, so `install.scope` admits 'standalone' beside the historical
    // global/project/temporary/source values (closed enum; every install member stays
    // nullable on the enclosing object).
    for (const scope of ['global', 'project', 'temporary', 'source', 'standalone'] as const) {
      const parsed = CliVersionSchema.parse({
        schemaVersion: 1,
        version: '1.15.0',
        install: { location: null, packageManager: null, scope },
      })

      expect(parsed.install.scope).toBe(scope)
    }
  })
})

const executedUpdatePlan115 = {
  changes: [
    { path: '.claude/skills/openspec-explore/SKILL.md', action: 'update', tool: 'claude' },
    { path: '.kimi-code/skills/openspec-propose/SKILL.md', action: 'delete', tool: 'kimi-code' },
    { path: '~/.minimax/skills/openspec-propose/SKILL.md', action: 'add', tool: 'minimax-code' },
  ],
  notes: [
    {
      code: 'legacy-tool-directories',
      message:
        'Moves out of a renamed tool directory are listed as a non-interactive update makes them. At a terminal, update asks first, and declining leaves those files where they are.',
    },
  ],
  failures: [{ tool: 'github-copilot', error: 'cloud sync unreachable' }],
  // OpenSpec 2.4 always emits it; a plan whose interoperability prompts would ask says true.
  asks: true,
  // Machine-wide writes are their own section, with `~`-collapsed absolute paths and no `tool`.
  globalSkills: {
    write: 'possible',
    changes: [
      { path: '~/.agents/skills/openspec-propose/SKILL.md', action: 'update', edit: 'edited' },
      { path: '~/.claude/skills/openspec-explore', action: 'add', edit: 'clean' },
    ],
  },
} as const

describe('OpenSpec 1.15 update dry-run UpdatePlan CLI contract', () => {
  it('decodes a full plan with add/update/delete changes, notes, and per-tool failures', () => {
    const parsed = CliUpdatePlanSchema.parse(executedUpdatePlan115)
    expect(parsed.changes.map((change) => change.action)).toEqual(['update', 'delete', 'add'])
    expect(parsed.changes[2]?.path).toBe('~/.minimax/skills/openspec-propose/SKILL.md')
    expect(parsed.notes[0]?.code).toBe('legacy-tool-directories')
    expect(parsed.failures[0]?.tool).toBe('github-copilot')
  })

  it('keeps the three keys always present and always arrays, never sparse', () => {
    const empty = CliUpdatePlanSchema.parse({ changes: [], notes: [], failures: [], asks: false })
    expect(empty).toEqual({ changes: [], notes: [], failures: [], asks: false })
    expect(CliUpdatePlanSchema.safeParse({ changes: [], notes: [] }).success).toBe(false)
    expect(CliUpdatePlanSchema.safeParse({ changes: [], failures: [] }).success).toBe(false)
    expect(CliUpdatePlanSchema.safeParse({ notes: [], failures: [] }).success).toBe(false)
  })

  it('requires the 2.4 asks member and keeps globalSkills absent when upstream omits it', () => {
    // 2.4 always emits `asks`; a payload without it is not a 2.4 plan.
    expect(CliUpdatePlanSchema.safeParse({ changes: [], notes: [], failures: [] }).success).toBe(
      false
    )
    const noGlobals = CliUpdatePlanSchema.parse({
      changes: [],
      notes: [],
      failures: [],
      asks: false,
    })
    expect(noGlobals).not.toHaveProperty('globalSkills')
  })

  it('decodes the 2.4 global-skills section with its write classification and edit facts', () => {
    const parsed = CliUpdatePlanSchema.parse(executedUpdatePlan115)
    expect(parsed.asks).toBe(true)
    expect(parsed.globalSkills?.write).toBe('possible')
    expect(parsed.globalSkills?.changes[0]).toMatchObject({
      path: '~/.agents/skills/openspec-propose/SKILL.md',
      action: 'update',
      edit: 'edited',
    })
  })

  it('rejects a global-skills shape outside the closed 2.4 unions', () => {
    expect(
      CliUpdatePlanSchema.safeParse({
        changes: [],
        notes: [],
        failures: [],
        asks: false,
        globalSkills: { write: 'certain', changes: [] },
      }).success
    ).toBe(false)
    expect(
      CliUpdatePlanSchema.safeParse({
        changes: [],
        notes: [],
        failures: [],
        asks: false,
        globalSkills: {
          write: 'definite',
          changes: [{ path: 'a', action: 'add', edit: 'modified' }],
        },
      }).success
    ).toBe(false)
  })

  it('rejects actions and note codes outside the closed unions', () => {
    expect(
      CliUpdatePlanSchema.safeParse({
        changes: [{ path: 'a.md', action: 'rename', tool: 'claude' }],
        notes: [],
        failures: [],
      }).success
    ).toBe(false)
    expect(
      CliUpdatePlanSchema.safeParse({
        changes: [],
        notes: [{ code: 'unknown-note', message: 'x' }],
        failures: [],
      }).success
    ).toBe(false)
  })

  it('decodes the command-failure envelope through the same schema while exit carries the failure', () => {
    const result = parseCliCommandResult(
      {
        success: false,
        stdout: JSON.stringify({
          changes: [],
          notes: [],
          failures: [],
          asks: false,
          status: [
            {
              severity: 'error',
              code: 'update_error',
              message: "No OpenSpec directory found. Run 'openspec init' first.",
            },
          ],
        }),
        stderr: '',
        exitCode: 1,
      },
      CliUpdatePlanSchema
    )
    expect(result.exitCode).toBe(1)
    expect(result.success).toBe(false)
    expect(result.data).toMatchObject({ changes: [], notes: [], failures: [], asks: false })
    expect(result.diagnostics).toEqual([
      {
        severity: 'error',
        code: 'update_error',
        message: "No OpenSpec directory found. Run 'openspec init' first.",
      },
    ])
    expect(result.contractError).toBeUndefined()
  })

  it('keeps non-empty failures a successful plan: exit 0 is the plan truth', async () => {
    const execute = vi.fn(async (_args: string[]) => ({
      success: true,
      stdout: JSON.stringify(executedUpdatePlan115),
      stderr: '',
      exitCode: 0,
    }))
    const contracts = new OpenSpecCliContractExecutor(execute)

    const gated = await contracts.updatePlan({ capabilities: capabilities25 })
    expect(gated.kind).toBe('executed')
    if (gated.kind !== 'executed') return
    expect(gated.result.exitCode).toBe(0)
    expect(gated.result.success).toBe(true)
    expect(gated.result.data?.failures).toHaveLength(1)
    expect(gated.result.diagnostics).toEqual([])
  })

  it('builds the dry-run argv only for the admitted updateDryRun capability', async () => {
    const execute = vi.fn(async (_args: string[]) => ({
      success: true,
      stdout: JSON.stringify({ changes: [], notes: [], failures: [], asks: false }),
      stderr: '',
      exitCode: 0,
    }))
    const contracts = new OpenSpecCliContractExecutor(execute)

    const refused = await contracts.updatePlan({ capabilities: capabilities117 })
    expect(refused).toEqual({ kind: 'unavailable', capability: 'updateDryRun' })
    expect(
      await contracts.updatePlan({
        capabilities: deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('1.15.0')),
      })
    ).toEqual({ kind: 'unavailable', capability: 'updateDryRun' })
    expect(execute).not.toHaveBeenCalled()

    const admitted = await contracts.updatePlan({ capabilities: capabilities25 })
    expect(admitted.kind).toBe('executed')
    expect(execute.mock.calls[0]?.[0]).toEqual(['update', '--dry-run', '--json'])

    await contracts.updatePlan({ capabilities: capabilities25, force: true })
    expect(execute.mock.calls[1]?.[0]).toEqual(['update', '--dry-run', '--json', '--force'])
  })

  it('builds lifecycle actions argv only for the 2.3 lifecycleActions capability', async () => {
    const execute = vi.fn(async (_args: string[]) => ({
      success: true,
      stdout: JSON.stringify({ root: {}, hooks: [] }),
      stderr: '',
      exitCode: 0,
    }))
    const contracts = new OpenSpecCliContractExecutor(execute)

    // No earlier line has the command at all, so the refusal must precede argv construction.
    const refused = await contracts.lifecycleActions({ capabilities: capabilities117 })
    expect(refused).toEqual({ kind: 'unavailable', capability: 'lifecycleActions' })
    expect(refused.kind === 'unavailable' && refused.capability).not.toBe(undefined)
    expect(execute).not.toHaveBeenCalled()

    const listed = await contracts.lifecycleActions({ capabilities: capabilities25 })
    expect(listed.kind).toBe('executed')
    expect(execute.mock.calls[0]?.[0]).toEqual(['lifecycle', 'actions', '--json'])

    await contracts.lifecycleActions({ capabilities: capabilities25, at: 'change.apply.before' })
    expect(execute.mock.calls[1]?.[0]).toEqual([
      'lifecycle',
      'actions',
      '--at',
      'change.apply.before',
      '--json',
    ])
  })
})

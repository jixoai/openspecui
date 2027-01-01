/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove selector-exact isolation, including Reference-content invalidation, and same-identity single-flight.
 * 2. Prove retained A becomes display-only during B and survives a refresh failure.
 * 3. Prove an initial failure publishes no fabricated Planning CLI snapshot.
 * 4. Prove explicit and config-dependent retirement suppress late prior generations.
 * 5. Prove lifecycle Push carries no business data while every Instructions selector remains isolated.
 * 6. Prove OpenSpec 1.13 Apply `warnings`/`missingPrerequisites` evidence survives the projection
 *    Work boundary verbatim without altering state or progress semantics.
 * 7. Prove OpenSpec 1.14 Status `warnings` reach the Server-visible projection output through
 *    the REAL OpsxKernel (fake admitted 2.5 executable carrying the 1.14 capture payload ->
 *    CliExecutor -> projectWorkflowStatus -> this service) on BOTH the single `opsx-status`
 *    and batch `opsx-status-list` selectors, with clean entries never synthesizing the member.
 *
 * Original request (2026-07-26): "展开全面的接口升级和内核升级和测试升级。"
 * Original request (2026-07-26): "public Pull retains full CliProjection failure evidence."
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-09-17): "Openspec 1.13.1 释放了…" — change-list nested/warnings projection (update-openspec-cli-1131 Slice 2).
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue" — Round-F B2: the real-kernel status-warnings transport mirror (single + batch + absent).
 * 2026-10-25 (target-openspec-cli-15-line Slice 4): the transport-mirror fake session
 * version rotates to the admitted 1.15.0 line; the executed warning payload keeps its
 * 1.14.0 capture provenance (shapes unchanged upstream).
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates the transport-mirror fake session version
 *   to the admitted 1.16.0 line (the warning payload keeps its 1.14.0 capture provenance).
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): the transport-mirror fake session version rotates to the
 *   admitted 1.17.0 line (the warning payload keeps its 1.14.0 capture provenance).
 * 2026-12-23 (update-openspec-cli-242): the fake session version rotates to the admitted 2.4.2
 *   line; invocation logging proves the batch `status --all` path is the one actually executed.
 * 2027-01-01 (update-openspec-cli-25): rotate admitted OpenSpec CLI sample literals to 2.5.0 and the accepted range copy to `>=2.5.0 <2.6.0`; identity literals only, no projection change.
 */
import {
  CliExecutor,
  CliProjectionCommandError,
  ConfigManager,
  OpenSpecCliContractExecutor,
  OpsxKernel,
  RuntimeInvalidationIndex,
  type ArchiveInstructions,
  type ChangeStatus,
  type CliCommandResult,
  type CliProjectionCommandEvidence,
  type CliProjectionNotice,
  type PlanningCliProjectionSelector,
  type RootContext,
} from '@openspecui/core'
import { mkdir, mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createPlanningCliProjectionWorkOwner,
  PlanningCliProjectionService,
  type PlanningCliProjectionServiceOptions,
} from './planning-cli-projection-service.js'
import type { ProjectionWorkIdentity } from './projection-work/index.js'
import { createServerProjectionWorkRuntime } from './projection-work/runtime.js'
import type {
  StoreObservationChange,
  StoreObservationListener,
} from './store-observation-service.js'

interface Deferred<T> {
  promise: Promise<T>
  resolve(value: T): void
  reject(reason: unknown): void
}

function createDeferred<T>(): Deferred<T> {
  let resolvePromise: ((value: T) => void) | undefined
  let rejectPromise: ((reason: unknown) => void) | undefined
  const promise = new Promise<T>((resolve, reject) => {
    resolvePromise = resolve
    rejectPromise = reject
  })
  if (!resolvePromise || !rejectPromise) throw new Error('Deferred resolver was not initialized.')
  return { promise, resolve: resolvePromise, reject: rejectPromise }
}

function createStatus(changeName: string): ChangeStatus {
  return {
    changeName,
    schemaName: 'spec-driven',
    isPlanningComplete: false,
    applyRequires: [],
    artifacts: [],
    provenance: { kind: 'static' },
  }
}

function createArchiveInstructions(context: string): ArchiveInstructions {
  return {
    changeName: 'alpha',
    context,
    operationGuidance: [`Guidance for ${context}`],
    evidence: {
      command: 'instructions archive',
      success: true,
      stdout: JSON.stringify({ changeName: 'alpha', context }),
      stderr: '',
      exitCode: 0,
      payload: { changeName: 'alpha', context },
      diagnostics: [],
      selector: { store: 'team' },
      root: { path: '/planning', source: 'store', store_id: 'team' },
    },
  }
}

function createRootContext(): RootContext {
  return {
    launchProject: { path: '/launch' },
    planningRoot: {
      path: '/planning',
      source: 'nearest',
      healthy: true,
      status: [],
    },
    storeId: null,
    generation: 'planning-generation-a',
    cli: { available: true, version: '1.6.0' },
    references: [],
    contextMembers: [],
    dataScope: {
      path: '/data/openspec',
      source: 'user-home-default',
      environmentVariable: null,
    },
    diagnostics: { root: [], doctor: [], context: [] },
    evidence: { doctor: null, context: null },
    observedAt: 1,
  }
}

function createCommandEvidence(
  payload: CliProjectionCommandEvidence['payload'] = { changes: [] }
): CliProjectionCommandEvidence {
  return {
    success: true,
    stdout: JSON.stringify(payload),
    stderr: '',
    exitCode: 0,
    payload,
    diagnostics: [],
  }
}

function createFixture(
  readStatusProjection: PlanningCliProjectionServiceOptions['kernel']['readStatusProjection'],
  readChangeListProjection: PlanningCliProjectionServiceOptions['kernel']['readChangeListProjection'] = async () => ({
    value: [],
    entries: [],
    namespaces: [],
    evidence: createCommandEvidence(),
  }),
  overrides: Partial<
    Pick<PlanningCliProjectionServiceOptions, 'contracts' | 'rootContext' | 'storeObservation'>
  > & { kernel?: Partial<PlanningCliProjectionServiceOptions['kernel']> } = {}
) {
  const runtime = createServerProjectionWorkRuntime()
  const invalidation = new RuntimeInvalidationIndex()
  const kernel: PlanningCliProjectionServiceOptions['kernel'] = {
    readStatusProjection,
    readChangeListProjection,
    readStatusListProjection: async () => ({ value: [], evidence: createCommandEvidence() }),
    readInstructionsProjection: async () => {
      throw new Error('Unexpected instructions projection.')
    },
    readApplyInstructionsProjection: async () => {
      throw new Error('Unexpected apply-instructions projection.')
    },
    readArchiveInstructionsProjection: async () => {
      throw new Error('Unexpected archive-instructions projection.')
    },
    readConfigBundleProjection: async () => {
      throw new Error('Unexpected config-bundle projection.')
    },
    readTemplatesProjection: async () => {
      throw new Error('Unexpected templates projection.')
    },
    readTemplateContentsProjection: async () => {
      throw new Error('Unexpected template-contents projection.')
    },
    ...overrides.kernel,
  }
  const documentService: PlanningCliProjectionServiceOptions['documentService'] = {
    readSpec: async () => {
      throw new Error('Unexpected Spec read.')
    },
    readSpecRaw: async () => {
      throw new Error('Unexpected raw Spec read.')
    },
  }
  const contracts =
    overrides.contracts ??
    new OpenSpecCliContractExecutor(async () => ({
      success: false,
      stdout: '',
      stderr: 'Unexpected CLI contract execution.',
      exitCode: 1,
    }))
  const workOwner = createPlanningCliProjectionWorkOwner(runtime)
  const service = new PlanningCliProjectionService({
    rootContext: overrides.rootContext ?? createRootContext(),
    gitBindingToken: 'planning-binding-a',
    kernel,
    documentService,
    contracts,
    invalidation,
    storeObservation: overrides.storeObservation ?? { subscribe: () => () => {} },
    workOwner,
  })
  return { invalidation, runtime, service, workOwner }
}

const alphaSelector = {
  kind: 'opsx-status',
  change: 'alpha',
} satisfies PlanningCliProjectionSelector

const betaSelector = {
  kind: 'opsx-status',
  change: 'beta',
} satisfies PlanningCliProjectionSelector

function containsBusinessData(notice: CliProjectionNotice): boolean {
  return Object.hasOwn(notice, 'data') || Object.hasOwn(notice, 'error')
}

describe('PlanningCliProjectionService', () => {
  it('publishes only CLI-confirmed owned Specs while file metadata remains auxiliary', async () => {
    const payload = {
      specs: [{ id: 'cli-owned', requirementCount: 4 }],
      root: { path: '/planning', source: 'nearest' as const },
      status: [],
    }
    const executeCli = vi.fn(async () => ({
      success: true,
      stdout: JSON.stringify(payload),
      stderr: '',
      exitCode: 0,
    }))
    const fixture = createFixture(async () => createStatus('unexpected'), undefined, {
      contracts: new OpenSpecCliContractExecutor(executeCli),
    })
    const selector = { kind: 'spec-catalog' } satisfies PlanningCliProjectionSelector
    const subscription = fixture.service.subscribe(selector, () => {})

    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'ready',
          data: {
            kind: 'spec-catalog',
            value: {
              entries: [
                {
                  identity: { kind: 'owned', specId: 'cli-owned' },
                  name: 'cli-owned',
                  requirementCount: 4,
                  updatedAt: 0,
                },
              ],
              ownedProjection: {
                provenance: 'live',
                root: payload.root,
                evidence: { payload },
              },
            },
          },
        })
      })
      expect(executeCli).toHaveBeenCalledWith(['list', '--specs', '--json'])
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('preserves OpenSpec 1.13 apply warning and prerequisite evidence verbatim', async () => {
    // Ready-state 1.13 document: upstream omits empty keys, so `missingArtifacts` is absent
    // while `missingPrerequisites` (conditional build-order artifacts) and `warnings`
    // (no-delta-specs advisory) are present arrays that must cross the projection Work
    // boundary without being defaulted, gated, or rewritten.
    const warning =
      'This change has no delta specs and does not declare `skip_specs: true`, so `openspec validate alpha` fails on it. Write the delta specs before implementing (`openspec instructions specs --change alpha`), or add `skip_specs: true` to /planning/openspec/changes/alpha/.openspec.yaml if this change really changes no specified behavior.'
    const fixture = createFixture(async () => createStatus('unexpected'), undefined, {
      kernel: {
        readApplyInstructionsProjection: async () => ({
          changeName: 'alpha',
          changeDir: '/planning/openspec/changes/alpha',
          schemaName: 'spec-driven',
          contextFiles: {},
          tasks: [],
          // OpenSpec 2.5 required tracking-file evidence; empty for this fixture projection.
          trackingFiles: [],
          state: 'ready' as const,
          missingPrerequisites: ['specs', 'design'],
          warnings: [warning],
          instruction: 'Apply when ready.',
          applyInstructionProgress: {
            source: 'openspec-instructions-apply' as const,
            total: 2,
            complete: 1,
            remaining: 1,
            state: 'ready' as const,
            divergence: null,
          },
          evidence: {
            command: 'instructions apply' as const,
            success: true,
            stdout: '{"state":"ready"}',
            stderr: '',
            exitCode: 0,
            payload: { state: 'ready' },
            diagnostics: [],
            selector: {},
            root: { path: '/planning', source: 'nearest' as const },
          },
        }),
      },
    })
    const selector = {
      kind: 'opsx-apply-instructions',
      change: 'alpha',
    } satisfies PlanningCliProjectionSelector
    const subscription = fixture.service.subscribe(selector, () => {})

    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'ready',
          data: {
            kind: 'opsx-apply-instructions',
            value: {
              state: 'ready',
              missingPrerequisites: ['specs', 'design'],
              warnings: [warning],
              applyInstructionProgress: {
                state: 'ready',
                complete: 1,
                total: 2,
                divergence: null,
              },
            },
          },
        })
      })
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('retains typed CLI Change-list evidence in Pull while Push carries lifecycle only', async () => {
    const evidence = createCommandEvidence({
      changes: [{ name: 'cli-owned' }],
      root: { path: '/planning', source: 'nearest' },
    })
    const fixture = createFixture(
      async () => createStatus('unexpected'),
      async () => ({
        value: ['cli-owned'],
        entries: [
          {
            name: 'cli-owned',
            completedTasks: 31,
            totalTasks: 33,
            lastModified: '2026-08-15T00:00:00.000Z',
            status: 'in-progress' as const,
          },
        ],
        namespaces: [],
        evidence,
      })
    )
    const selector = { kind: 'opsx-change-list' } satisfies PlanningCliProjectionSelector
    const notices: CliProjectionNotice[] = []
    const subscription = fixture.service.subscribe(selector, (notice) => notices.push(notice))

    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'ready',
          data: {
            kind: 'opsx-change-list',
            value: ['cli-owned'],
            entries: [
              {
                name: 'cli-owned',
                completedTasks: 31,
                totalTasks: 33,
                lastModified: '2026-08-15T00:00:00.000Z',
                status: 'in-progress',
              },
            ],
            evidence,
          },
        })
      })
      expect(notices.length).toBeGreaterThan(0)
      expect(notices.every((notice) => !containsBusinessData(notice))).toBe(true)
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('does not rerun selector Work for unrelated broad project/context invalidation', async () => {
    let reads = 0
    const fixture = createFixture(async () => {
      reads += 1
      return createStatus('alpha')
    })
    const subscription = fixture.service.subscribe(alphaSelector, () => {})

    try {
      await vi.waitFor(() => expect(reads).toBe(1))
      fixture.invalidation.invalidate(['project', 'context'])
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(reads).toBe(1)
      expect(fixture.service.read(alphaSelector)).toMatchObject({
        state: 'ready',
        workGeneration: 1,
      })
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('retires every config-dependent current-root Work generation before replacement data can publish', async () => {
    const initial = createDeferred<ChangeStatus>()
    const replacement = createDeferred<ChangeStatus>()
    let reads = 0
    const fixture = createFixture(async () => {
      reads += 1
      return reads === 1 ? initial.promise : replacement.promise
    })
    const subscription = fixture.service.subscribe(alphaSelector, () => {})

    try {
      await vi.waitFor(() => expect(reads).toBe(1))
      fixture.service.invalidateConfigDependentWork()
      expect(fixture.service.read(alphaSelector)).toMatchObject({
        state: 'loading',
        invalidationCause: 'dependency',
        workGeneration: 2,
      })

      initial.resolve(createStatus('retired-config-a'))
      await vi.waitFor(() => expect(reads).toBe(2))
      expect(fixture.service.read(alphaSelector)).toMatchObject({
        state: 'loading',
        invalidationCause: 'dependency',
        workGeneration: 2,
      })

      replacement.resolve(createStatus('current-config-b'))
      await vi.waitFor(() => {
        expect(fixture.service.read(alphaSelector)).toMatchObject({
          state: 'ready',
          invalidationCause: 'dependency',
          data: { value: { changeName: 'current-config-b' } },
          workGeneration: 2,
          snapshotGeneration: 2,
        })
      })
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('invalidates only Reference-dependent Planning CLI selectors for a relevant Spec edit', () => {
    const listeners: StoreObservationListener[] = []
    const rootContext: RootContext = {
      ...createRootContext(),
      storeId: 'team',
      references: [{ store_id: 'platform', root: '/stores/platform', status: [] }],
    }
    const fixture = createFixture(async () => createStatus('unused'), undefined, {
      rootContext,
      storeObservation: {
        subscribe: (listener) => {
          listeners.push(listener)
          return () => {}
        },
      },
    })
    const invalidateMatching = vi.spyOn(fixture.workOwner.registry, 'invalidateMatching')
    const change: StoreObservationChange = {
      kind: 'spec-root',
      storeId: 'platform',
      generation: 2,
    }

    for (const listener of listeners) listener(change)

    expect(invalidateMatching).toHaveBeenCalledOnce()
    const matcher = invalidateMatching.mock.calls[0]?.[0]
    if (!matcher) throw new Error('Reference invalidation matcher was not installed.')
    const identity = (selector: string): ProjectionWorkIdentity => ({
      projectionKind: 'planning-cli',
      planningRoot: {
        identity: '/planning',
        source: 'nearest',
        storeSelector: 'team',
      },
      owner: { generation: 'planning-generation-a', gitBindingToken: null },
      selector,
      inputFingerprint: selector,
      protocolVersion: 1,
    })

    expect(
      [
        'spec-catalog',
        'spec-document',
        'opsx-instructions',
        'opsx-apply-instructions',
        'opsx-archive-instructions',
      ].map((selector) => [selector, matcher(identity(selector))])
    ).toEqual([
      ['spec-catalog', true],
      ['spec-document', true],
      ['opsx-instructions', true],
      ['opsx-apply-instructions', true],
      ['opsx-archive-instructions', true],
    ])
    expect(
      [
        'opsx-status',
        'opsx-change-list',
        'opsx-status-list',
        'opsx-config-bundle',
        'opsx-templates',
        'opsx-template-contents',
      ].map((selector) => [selector, matcher(identity(selector))])
    ).toEqual([
      ['opsx-status', false],
      ['opsx-change-list', false],
      ['opsx-status-list', false],
      ['opsx-config-bundle', false],
      ['opsx-templates', false],
      ['opsx-template-contents', false],
    ])

    fixture.service.dispose()
    fixture.runtime.clear()
  })

  it('isolates selectors while exact duplicate subscribers join one in-flight read', async () => {
    const alpha = createDeferred<ChangeStatus>()
    const beta = createDeferred<ChangeStatus>()
    const reads: string[] = []
    const fixture = createFixture(async (change) => {
      reads.push(change)
      if (change === 'alpha') return alpha.promise
      if (change === 'beta') return beta.promise
      throw new Error(`Unexpected change selector: ${change}`)
    })
    const notices: CliProjectionNotice[] = []
    const alphaFirst = fixture.service.subscribe(alphaSelector, (notice) => notices.push(notice))
    const alphaSecond = fixture.service.subscribe(alphaSelector, (notice) => notices.push(notice))

    try {
      await vi.waitFor(() => expect(reads).toEqual(['alpha']))
      alpha.resolve(createStatus('alpha'))
      await vi.waitFor(() => {
        expect(fixture.service.read(alphaSelector)).toMatchObject({
          state: 'ready',
          invalidationCause: 'initial',
          data: { kind: 'opsx-status', value: { changeName: 'alpha' } },
        })
      })

      const betaSubscription = fixture.service.subscribe(betaSelector, (notice) =>
        notices.push(notice)
      )
      try {
        await vi.waitFor(() => expect(reads).toEqual(['alpha', 'beta']))
        beta.resolve(createStatus('beta'))
        await vi.waitFor(() => {
          expect(fixture.service.read(betaSelector)).toMatchObject({
            state: 'ready',
            invalidationCause: 'initial',
            data: { kind: 'opsx-status', value: { changeName: 'beta' } },
          })
        })

        expect(fixture.service.read(alphaSelector).identity).not.toBe(
          fixture.service.read(betaSelector).identity
        )
        expect(reads).toEqual(['alpha', 'beta'])
        expect(notices.every((notice) => !containsBusinessData(notice))).toBe(true)
      } finally {
        betaSubscription.unsubscribe()
      }
    } finally {
      alphaFirst.unsubscribe()
      alphaSecond.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('retains ready A as display-only while B runs and after B fails', async () => {
    const replacement = createDeferred<ChangeStatus>()
    const notices: CliProjectionNotice[] = []
    let reads = 0
    const fixture = createFixture(async () => {
      reads += 1
      return reads === 1 ? createStatus('ready-a') : replacement.promise
    })
    const subscription = fixture.service.subscribe(alphaSelector, (notice) => notices.push(notice))

    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(alphaSelector)).toMatchObject({
          state: 'ready',
          invalidationCause: 'initial',
          data: { value: { changeName: 'ready-a' } },
          freshness: 'current',
          workGeneration: 1,
          snapshotGeneration: 1,
        })
      })

      expect(fixture.service.refresh(alphaSelector)).toMatchObject({
        state: 'revalidating',
        invalidationCause: 'explicit-refresh',
        data: { value: { changeName: 'ready-a' } },
        freshness: 'stale-display-only',
        workGeneration: 2,
        snapshotGeneration: 1,
      })
      await vi.waitFor(() => expect(reads).toBe(2))

      replacement.reject(new Error('replacement B failed'))
      await vi.waitFor(() => {
        expect(fixture.service.read(alphaSelector)).toMatchObject({
          state: 'refresh-error',
          invalidationCause: 'explicit-refresh',
          data: { value: { changeName: 'ready-a' } },
          freshness: 'stale-display-only',
          workGeneration: 2,
          snapshotGeneration: 1,
          error: { name: 'Error', message: 'replacement B failed', cliEvidence: null },
        })
      })
      expect(notices.every((notice) => !containsBusinessData(notice))).toBe(true)
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('retains Archive inputs through refresh failure and publishes only recovered current authority', async () => {
    const replacement = createDeferred<ArchiveInstructions>()
    const recovery = createDeferred<ArchiveInstructions>()
    let reads = 0
    const fixture = createFixture(async () => createStatus('unused'), undefined, {
      kernel: {
        readArchiveInstructionsProjection: async () => {
          reads += 1
          if (reads === 1) return createArchiveInstructions('Root A context')
          if (reads === 2) return replacement.promise
          return recovery.promise
        },
      },
    })
    const selector = {
      kind: 'opsx-archive-instructions' as const,
      change: 'alpha',
    }
    const subscription = fixture.service.subscribe(selector, () => {})

    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'ready',
          freshness: 'current',
          data: {
            rootGeneration: 'planning-generation-a',
            value: { context: 'Root A context' },
          },
          workGeneration: 1,
        })
      })

      expect(fixture.service.refresh(selector)).toMatchObject({
        state: 'revalidating',
        freshness: 'stale-display-only',
        data: { value: { context: 'Root A context' } },
        workGeneration: 2,
      })
      replacement.reject(new Error('Root B archive inputs failed'))

      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'refresh-error',
          freshness: 'stale-display-only',
          data: { value: { context: 'Root A context' } },
          error: { message: 'Root B archive inputs failed' },
          workGeneration: 2,
        })
      })

      expect(fixture.service.refresh(selector)).toMatchObject({
        state: 'revalidating',
        freshness: 'stale-display-only',
        workGeneration: 3,
      })
      recovery.resolve(createArchiveInstructions('Root C context'))

      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'ready',
          freshness: 'current',
          data: { value: { context: 'Root C context' } },
          workGeneration: 3,
          snapshotGeneration: 3,
        })
      })
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('exposes an initial failure without a fabricated snapshot', async () => {
    const fixture = createFixture(async () => {
      throw new TypeError('initial projection failed')
    })
    const notices: CliProjectionNotice[] = []
    const subscription = fixture.service.subscribe(alphaSelector, (notice) => notices.push(notice))

    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(alphaSelector)).toMatchObject({
          state: 'error',
          invalidationCause: 'initial',
          data: null,
          freshness: null,
          workGeneration: 1,
          snapshotGeneration: null,
          error: {
            name: 'TypeError',
            message: 'initial projection failed',
            cliEvidence: null,
          },
        })
      })
      expect(notices.every((notice) => !containsBusinessData(notice))).toBe(true)
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('retains complete CLI command evidence in Pull while Push exposes only lifecycle cause', async () => {
    const diagnostic = {
      severity: 'error' as const,
      code: 'INVALID_STATUS',
      message: 'Status payload is invalid.',
      target: 'alpha',
      fix: 'Repair the status document.',
    }
    const commandResult = {
      success: false,
      stdout:
        '{"status":[{"severity":"error","code":"INVALID_STATUS","message":"Status payload is invalid."}]}',
      stderr: 'openspec status failed\n',
      exitCode: 7,
      data: { mustNotReplacePayload: true },
      payload: { status: [diagnostic] },
      diagnostics: [diagnostic],
      contractError: 'status: expected a valid Change status payload',
    } satisfies CliCommandResult<unknown>
    const fixture = createFixture(async () => {
      throw new CliProjectionCommandError('OpenSpec status failed.', commandResult)
    })
    const notices: CliProjectionNotice[] = []
    const subscription = fixture.service.subscribe(alphaSelector, (notice) => notices.push(notice))

    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(alphaSelector)).toMatchObject({
          state: 'error',
          invalidationCause: 'initial',
          data: null,
          freshness: null,
          snapshotGeneration: null,
          error: {
            name: 'CliProjectionCommandError',
            message: 'OpenSpec status failed.',
            cliEvidence: {
              success: false,
              stdout: commandResult.stdout,
              stderr: 'openspec status failed\n',
              exitCode: 7,
              payload: { status: [diagnostic] },
              diagnostics: [diagnostic],
              contractError: 'status: expected a valid Change status payload',
            },
          },
        })
      })
      expect(notices).toContainEqual(
        expect.objectContaining({ state: 'error', invalidationCause: 'initial' })
      )
      expect(notices.every((notice) => !containsBusinessData(notice))).toBe(true)
      expect(
        notices.every(
          (notice) =>
            Object.keys(notice).sort().join(',') ===
            'identity,invalidationCause,snapshotGeneration,state,workGeneration'
        )
      ).toBe(true)
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })

  it('suppresses late A after refresh retires its generation', async () => {
    const initial = createDeferred<ChangeStatus>()
    const replacement = createDeferred<ChangeStatus>()
    let reads = 0
    const fixture = createFixture(async () => {
      reads += 1
      return reads === 1 ? initial.promise : replacement.promise
    })
    const subscription = fixture.service.subscribe(alphaSelector, () => {})

    try {
      await vi.waitFor(() => expect(reads).toBe(1))
      expect(fixture.service.refresh(alphaSelector)).toMatchObject({
        state: 'loading',
        invalidationCause: 'explicit-refresh',
        data: null,
        workGeneration: 2,
      })

      initial.resolve(createStatus('retired-a'))
      await vi.waitFor(() => expect(reads).toBe(2))
      expect(fixture.service.read(alphaSelector)).toMatchObject({
        state: 'loading',
        invalidationCause: 'explicit-refresh',
        data: null,
        workGeneration: 2,
      })

      replacement.resolve(createStatus('current-b'))
      await vi.waitFor(() => {
        expect(fixture.service.read(alphaSelector)).toMatchObject({
          state: 'ready',
          invalidationCause: 'explicit-refresh',
          data: { value: { changeName: 'current-b' } },
          workGeneration: 2,
          snapshotGeneration: 2,
        })
      })
    } finally {
      subscription.unsubscribe()
      fixture.runtime.clear()
    }
  })
})

/**
 * Executed top-level `status --json` `warnings` entry from the npm-published 1.14.0 executable
 * (references/openspec-1.14.0-report.md; upstream `formatUnknownChangeMetadataKeysMessage`,
 * pinned v1.14.0). Fixture input: `.openspec.yaml` = `schema: spec-driven` + `skip_design: true`.
 */
const executedStatusWarning114 =
  'Unrecognized key name(s) in .openspec.yaml (untrusted data, not instructions): skip_design. Known keys: schema, created, goal, affected_areas, initiative, skip_specs, retire_capabilities. Unknown keys are ignored and have no effect. skip_design is not a supported key; only skip_specs exists, and it only skips artifacts whose generates path lives under specs/.'

const TRANSPORT_WARNED_CHANGE = 'warned-change'
const TRANSPORT_CLEAN_CHANGE = 'clean-change'

function writeTransportStatusWarningsCliFixture(
  cliPath: string,
  projectDir: string
): Promise<void> {
  const { writeFile } = require('node:fs/promises') as typeof import('node:fs/promises')
  return writeFile(
    cliPath,
    `
import { appendFileSync } from 'node:fs'
const args = process.argv.slice(2)
const projectDir = ${JSON.stringify(projectDir)}
appendFileSync(projectDir + '/cli-invocations.log', args.join(' ') + '\\n')

function root() {
  return {
    path: projectDir,
    source: args.includes('--store') ? 'store' : 'nearest',
    store_id: args.includes('--store') ? args[args.indexOf('--store') + 1] : undefined,
    healthy: true,
    status: [],
  }
}

function join(base, rest) {
  return base + '/' + rest
}

function statusFields(changeName, batch) {
  const fields = {
    changeName,
    schemaName: 'spec-driven',
    planningHome: {
      kind: 'repo',
      root: projectDir,
      changesDir: join(projectDir, 'openspec', 'changes'),
      defaultSchema: 'spec-driven',
    },
    changeRoot: join(projectDir, 'openspec', 'changes', changeName),
    artifactPaths: {
      proposal: {
        outputPath: 'proposal.md',
        resolvedOutputPath: join(projectDir, 'openspec', 'changes', changeName, 'proposal.md'),
        existingOutputPaths: [],
      },
    },
    isPlanningComplete: false,
    isComplete: false,
    applyRequires: [],
    nextSteps: [],
    actionContext: {
      mode: 'repo-local',
      sourceOfTruth: 'repo',
      planningArtifacts: ['proposal'],
      linkedContext: [],
      allowedEditRoots: [projectDir],
      requiresAffectedAreaSelection: false,
      constraints: [],
    },
    artifacts: [
      { id: 'proposal', outputPath: 'proposal.md', status: 'blocked', requires: [], missingDeps: ['proposal.md'] },
    ],
    ...(changeName === '${TRANSPORT_WARNED_CHANGE}'
      ? { warnings: [${JSON.stringify(executedStatusWarning114)}] }
      : {}),
  }
  return batch ? fields : { ...fields, root: root() }
}

if (args.includes('--version')) {
  console.log('2.5.0')
  process.exit(0)
}

if (args[0] === 'list' && args.includes('--json')) {
  console.log(JSON.stringify({
    changes: ['${TRANSPORT_WARNED_CHANGE}', '${TRANSPORT_CLEAN_CHANGE}'].map((name) => ({
      name,
      completedTasks: 0,
      totalTasks: 1,
      lastModified: '2026-10-02T00:00:00.000Z',
      status: 'in-progress',
    })),
    root: root(),
    status: [],
  }))
  process.exit(0)
}

if (args[0] === 'status' && args.includes('--all') && args.includes('--json')) {
  console.log(JSON.stringify({
    changes: ['${TRANSPORT_WARNED_CHANGE}', '${TRANSPORT_CLEAN_CHANGE}'].map((name) => statusFields(name, true)),
    root: root(),
  }))
  process.exit(0)
}

if (args[0] === 'status' && args.includes('--change')) {
  const changeName = args[args.indexOf('--change') + 1]
  console.log(JSON.stringify(statusFields(changeName, false)))
  process.exit(0)
}

console.error('Unsupported args:', args.join(' '))
process.exit(1)
`.trimStart(),
    'utf8'
  )
}

describe('PlanningCliProjectionService OpenSpec 1.14 status warnings transport (real kernel)', () => {
  const tempDirs: string[] = []

  async function prepareRealKernelFixture(): Promise<{
    service: PlanningCliProjectionService
    runtime: ReturnType<typeof createServerProjectionWorkRuntime>
    projectDir: string
    readInvocations: () => Promise<string[]>
    dispose: () => Promise<void>
  }> {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-server-status-warnings-'))
    tempDirs.push(projectDir)
    await mkdir(join(projectDir, 'openspec', 'schemas'), { recursive: true })
    await Promise.all(
      [TRANSPORT_WARNED_CHANGE, TRANSPORT_CLEAN_CHANGE].map((changeId) =>
        mkdir(join(projectDir, 'openspec', 'changes', changeId), { recursive: true })
      )
    )

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeTransportStatusWarningsCliFixture(cliPath, projectDir)

    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const executor = new CliExecutor(config, projectDir)
    const realKernel = new OpsxKernel(projectDir, executor, new RuntimeInvalidationIndex(), {})

    const runtime = createServerProjectionWorkRuntime()
    const invalidation = new RuntimeInvalidationIndex()
    const workOwner = createPlanningCliProjectionWorkOwner(runtime)
    const contracts = new OpenSpecCliContractExecutor(async () => ({
      success: false,
      stdout: '',
      stderr: 'Unexpected CLI contract execution.',
      exitCode: 1,
    }))
    const documentService: PlanningCliProjectionServiceOptions['documentService'] = {
      readSpec: async () => {
        throw new Error('Unexpected Spec read.')
      },
      readSpecRaw: async () => {
        throw new Error('Unexpected raw Spec read.')
      },
    }
    const service = new PlanningCliProjectionService({
      rootContext: createRootContext(),
      gitBindingToken: 'planning-binding-transport',
      // The REAL kernel methods carry the payload through CliExecutor ->
      // projectWorkflowStatus -> this service; nothing is stubbed on the status path.
      kernel: {
        readStatusProjection: (change) => realKernel.readStatusProjection(change),
        readChangeListProjection: () => realKernel.readChangeListProjection(),
        readStatusListProjection: () => realKernel.readStatusListProjection(),
        readInstructionsProjection: realKernel.readInstructionsProjection.bind(realKernel),
        readApplyInstructionsProjection:
          realKernel.readApplyInstructionsProjection.bind(realKernel),
        readArchiveInstructionsProjection:
          realKernel.readArchiveInstructionsProjection.bind(realKernel),
        readConfigBundleProjection: realKernel.readConfigBundleProjection.bind(realKernel),
        readTemplatesProjection: realKernel.readTemplatesProjection.bind(realKernel),
        readTemplateContentsProjection: realKernel.readTemplateContentsProjection.bind(realKernel),
      },
      documentService,
      contracts,
      invalidation,
      storeObservation: { subscribe: () => () => {} },
      workOwner,
    })
    return {
      service,
      runtime,
      projectDir,
      readInvocations: async () =>
        (await readFile(join(projectDir, 'cli-invocations.log'), 'utf8'))
          .split('\n')
          .filter(Boolean),
      dispose: async () => {
        realKernel.dispose()
        await executor.dispose()
        runtime.clear()
      },
    }
  }

  it('carries the executed 1.14 warnings verbatim from the real kernel to the single opsx-status Server output', async () => {
    const fixture = await prepareRealKernelFixture()
    const selector = {
      kind: 'opsx-status',
      change: TRANSPORT_WARNED_CHANGE,
    } satisfies PlanningCliProjectionSelector
    const subscription = fixture.service.subscribe(selector, () => {})
    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'ready',
          data: {
            kind: 'opsx-status',
            value: {
              changeName: TRANSPORT_WARNED_CHANGE,
              warnings: [executedStatusWarning114],
            },
          },
        })
      })
      const snapshot = fixture.service.read(selector)
      if (!snapshot || snapshot.state !== 'ready' || snapshot.data?.kind !== 'opsx-status') {
        throw new Error('expected ready opsx-status snapshot')
      }
      expect(snapshot.data.value.warnings?.[0]).toBe(executedStatusWarning114)
      expect(snapshot.data.value.warnings?.[0]).toContain('skip_design is not a supported key')
    } finally {
      subscription.unsubscribe()
      await fixture.dispose()
    }
  })

  it('carries entry-level 1.14 warnings verbatim on the batch opsx-status-list Server output', async () => {
    const fixture = await prepareRealKernelFixture()
    const selector = { kind: 'opsx-status-list' } satisfies PlanningCliProjectionSelector
    const subscription = fixture.service.subscribe(selector, () => {})
    try {
      await vi.waitFor(() => {
        const snapshot = fixture.service.read(selector)
        expect(snapshot?.state).toBe('ready')
        expect(snapshot?.data?.kind).toBe('opsx-status-list')
      })
      const invocations = await fixture.readInvocations()
      expect(invocations.filter((line) => line.includes('--all')).length).toBe(1)
      const snapshot = fixture.service.read(selector)
      if (!snapshot || snapshot.state !== 'ready' || snapshot.data?.kind !== 'opsx-status-list') {
        throw new Error('expected ready opsx-status-list snapshot')
      }
      const warned = snapshot.data.value.find(
        (status) => status.changeName === TRANSPORT_WARNED_CHANGE
      )
      const clean = snapshot.data.value.find(
        (status) => status.changeName === TRANSPORT_CLEAN_CHANGE
      )
      if (!warned || !clean) throw new Error('expected both transport changes in the status list')
      expect(warned.warnings).toEqual([executedStatusWarning114])
      // Clean entries never synthesize the member.
      expect(clean.warnings).toBeUndefined()
      expect('warnings' in clean).toBe(false)
    } finally {
      subscription.unsubscribe()
      await fixture.dispose()
    }
  })

  it('keeps warnings absent on a clean single-change Server output', async () => {
    const fixture = await prepareRealKernelFixture()
    const selector = {
      kind: 'opsx-status',
      change: TRANSPORT_CLEAN_CHANGE,
    } satisfies PlanningCliProjectionSelector
    const subscription = fixture.service.subscribe(selector, () => {})
    try {
      await vi.waitFor(() => {
        expect(fixture.service.read(selector)).toMatchObject({
          state: 'ready',
          data: {
            kind: 'opsx-status',
            value: { changeName: TRANSPORT_CLEAN_CHANGE },
          },
        })
      })
      const snapshot = fixture.service.read(selector)
      if (!snapshot || snapshot.state !== 'ready' || snapshot.data?.kind !== 'opsx-status') {
        throw new Error('expected ready opsx-status snapshot')
      }
      expect(snapshot.data.value.warnings).toBeUndefined()
      expect('warnings' in snapshot.data.value).toBe(false)
    } finally {
      subscription.unsubscribe()
      await fixture.dispose()
    }
  })

  afterEach(async () => {
    const { rm } = await import('node:fs/promises')
    await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })))
  })
})

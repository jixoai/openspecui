/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Lock the Web compatibility gate to the OpenSpecUI 25 / CLI 2.5 single-series line.
 * 2. Prove incompatible-version blocking (retired 1.x windows, prereleases, next series) and
 *    the current-page-runtime escape hatch.
 * 3. Prove shared Root Context is the gate's only CLI availability truth and refresh is readonly.
 * 4. Prove the install hint names the admitted CLI series, never an unversioned @latest.
 *
 * Original request (2026-07-15): "CLI 1.6 compatibility gate."
 * Original request (2026-07-31): "目前这个版本先给它支持1.7.*，因为基本兼容。"
 * Owner correction (2026-07-31): Root observation refresh uses query transport.
 * Original request (2026-08-01): "v7不兼容1.6.x，明确要求必须使用 v1.7.x。"
 * Owner bypass-lifetime decision (2026-08-01): "仅当前页面会话有效"
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28, issue #258): the gate must not direct users at a version the
 *   admission gate then blocks.
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 * 2026-10-25 (target-openspec-cli-15-line Slice 4): the gate boundary rotated to the v15
 * window — admitted 1.15.x, retired v14 window (1.13/1.14), prerelease-in-range 1.15.0-rc.1,
 * next-series block at 1.16.0+.
 * 2026-11-04 (update-openspec-cli-16-line Slice 2): the gate boundary rotates to the v16
 * window — admitted 1.16.x, retired v15 window (1.14/1.15), prerelease-in-range 1.16.0-rc.1,
 * next-series block at 1.17.0+.
 * 2026-11-11 (update-openspec-cli-17): the gate boundary rotates to the v17 window —
 * admitted 1.17.x, retired v16 window (1.14/1.15/1.16), prerelease-in-range 1.17.0-rc.1,
 * next-series block at 1.18.0+.
 * 2026-12-07 (target/openspec-cli-2): the gate boundary rotates to the v23 window on a new
 * major — admitted 2.4.x, everything below is below-admitted (the just-retired 2.3 line plus the
 * 1.9/1.15/1.16/1.17 samples), prerelease-in-window 2.4.0-rc.1 stays blocked, next-series block at
 * 2.5.0+.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): the gate boundary rotates to the v25 window — admitted
 *   2.5.x, retired 2.4 line added to the below-admitted samples, prerelease-in-range 2.5.0-rc.1,
 *   next-series block at 2.6.0+, install hint @2.5.
 */
import type { RootContext, RootContextState } from '@openspecui/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CliHealthGate } from './cli-health-gate'

interface CliAvailability {
  available: boolean
  version?: string
  error?: string
}

let rootState: RootContextState
let config: { cli?: { command?: string; args?: string[] } } | undefined
let rootRefreshCalls = 0

function rootContext(cli: CliAvailability): RootContext {
  return {
    launchProject: { path: '/tmp/project' },
    planningRoot: cli.available
      ? { path: '/tmp/project', source: 'nearest', healthy: true, status: [] }
      : null,
    storeId: null,
    cli,
    references: [],
    contextMembers: [],
    dataScope: {
      path: '/tmp/data/openspec',
      source: 'user-home-default',
      environmentVariable: null,
    },
    diagnostics: { root: [], doctor: [], context: [] },
    evidence: { doctor: null, context: null },
    observedAt: 1,
  }
}

function setAvailability(cli: CliAvailability): void {
  const context = rootContext(cli)
  rootState = cli.available
    ? { state: 'ready', data: context, attempt: null, error: null, observedAt: 1 }
    : {
        state: 'error',
        data: null,
        attempt: context,
        error: { code: 'cli-unavailable', message: cli.error ?? 'CLI unavailable.' },
        observedAt: 1,
      }
}

vi.mock('@/lib/static-mode', () => ({
  isStaticMode: () => false,
}))

vi.mock('@/lib/use-subscription', () => ({
  useConfigSubscription: () => ({ data: config }),
}))

vi.mock('@/lib/use-context-subscription', () => ({
  useContextSubscription: () => ({
    data: rootState,
    isLoading: rootState.state === 'loading',
    error: null,
    authority: { state: 'current' },
  }),
  selectRootContextSnapshot: (state: RootContextState | undefined) => {
    if (!state || state.state === 'loading') return null
    return state.state === 'error' ? (state.data ?? state.attempt) : state.data
  },
}))

vi.mock('@/lib/trpc', () => ({
  queryClient: {
    invalidateQueries: async () => undefined,
  },
  trpc: {
    config: {
      getEffectiveCliCommand: {
        queryFilter: () => ({ queryKey: ['config.getEffectiveCliCommand'] }),
      },
    },
  },
  trpcClient: {
    config: {
      update: {
        mutate: async () => ({ success: true }),
      },
    },
    rootContext: {
      refreshProjection: {
        query: async () => {
          rootRefreshCalls += 1
          return { state: 'loading' }
        },
      },
    },
  },
}))

function renderGate() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <CliHealthGate />
    </QueryClientProvider>
  )
}

describe('CliHealthGate', () => {
  beforeEach(() => {
    setAvailability({ available: true, version: '2.5.0' })
    config = undefined
    rootRefreshCalls = 0
  })

  afterEach(() => {
    cleanup()
  })

  it('does not render for the current recommended OpenSpec CLI 2.4.x line', async () => {
    setAvailability({ available: true, version: '2.5.0' })
    renderGate()

    await waitFor(() => {
      expect(screen.queryByText(/OpenSpec CLI .* Required/)).not.toBeInTheDocument()
      expect(screen.queryByText(/upgrade/)).not.toBeInTheDocument()
    })
  })

  it('blocks the retired 2.4 line, the 1.15.x/1.16.x/1.17.x windows, and the 2.3 line in OpenSpecUI 25', async () => {
    // Every 1.x sample is below the admitted floor, and 2.3 is the just-retired v23 window: 2.4
    // opened a new major, so nothing below it stays supported non-current.
    const retired = [
      { version: '2.4.2', detected: /Detected OpenSpec CLI 2\.4\.2/ },
      { version: '2.3.0', detected: /Detected OpenSpec CLI 2\.3\.0/ },
      { version: '1.17.0', detected: /Detected OpenSpec CLI 1\.17\.0/ },
      { version: '1.16.0', detected: /Detected OpenSpec CLI 1\.16\.0/ },
      { version: '1.15.0', detected: /Detected OpenSpec CLI 1\.15\.0/ },
    ]

    for (const sample of retired) {
      setAvailability({ available: true, version: sample.version })
      renderGate()

      expect(
        await screen.findByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)
      ).toBeInTheDocument()
      expect(screen.getByText(sample.detected)).toBeInTheDocument()

      cleanup()
    }
  })

  it('blocks the retired OpenSpec CLI 1.9.x line in OpenSpecUI 25', async () => {
    setAvailability({ available: true, version: '1.9.0' })

    renderGate()

    expect(await screen.findByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)).toBeInTheDocument()
    expect(screen.getByText(/Detected OpenSpec CLI 1\.9\.0/)).toBeInTheDocument()
    // The legacy 1.9 line is below the admitted floor, so the copy can only point at the
    // recommended 2.3 range — never at the retired 1.9 line it just rejected.
    expect(screen.getByText(/recommends >=2\.5\.0 <2\.6\.0/)).toBeInTheDocument()
  })

  it('blocks prerelease versions inside the accepted window', async () => {
    setAvailability({ available: true, version: '2.5.0-rc.1' })

    renderGate()

    expect(await screen.findByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)).toBeInTheDocument()
    expect(screen.getByText(/Detected OpenSpec CLI 2\.5\.0-rc\.1/)).toBeInTheDocument()
  })

  it('blocks OpenSpec CLI 2.6.0 and newer', async () => {
    setAvailability({ available: true, version: '2.6.0' })

    renderGate()

    expect(await screen.findByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)).toBeInTheDocument()
    expect(screen.getByText(/Detected OpenSpec CLI 2\.6\.0/)).toBeInTheDocument()
  })

  it('recommends installing the admitted CLI series instead of an unversioned @latest', async () => {
    setAvailability({ available: true, version: '1.17.0' })

    renderGate()

    expect(await screen.findByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)).toBeInTheDocument()
    expect(screen.getByText(/npm install -g @fission-ai\/openspec@2\.5/)).toBeInTheDocument()
    expect(screen.queryByText(/^npm install -g @fission-ai\/openspec$/)).not.toBeInTheDocument()
  })

  it('offers a skip-version-check escape hatch when the CLI is available', async () => {
    setAvailability({ available: true, version: '2.6.0' })

    renderGate()

    expect(await screen.findByText(/Skip version check/)).toBeInTheDocument()
  })

  it('clears the blocking dialog after skipping the version check for the current runtime', async () => {
    setAvailability({ available: true, version: '1.9.0' })

    const firstRuntime = renderGate()

    const skip = await screen.findByText(/Skip version check/)
    fireEvent.click(skip)

    await waitFor(() => {
      expect(screen.queryByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)).not.toBeInTheDocument()
    })

    firstRuntime.unmount()
    renderGate()

    expect(await screen.findByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)).toBeInTheDocument()
    expect(screen.getByText(/Detected OpenSpec CLI 1\.9\.0/)).toBeInTheDocument()
  })

  it('does not offer a skip escape hatch when the CLI is unavailable', async () => {
    setAvailability({ available: false, error: 'command not found' })

    renderGate()

    expect(await screen.findByText(/OpenSpec CLI >=2\.5\.0 <2\.6\.0 Required/)).toBeInTheDocument()
    expect(screen.queryByText(/Skip version check/)).not.toBeInTheDocument()
  })

  it('rechecks by invalidating the shared Root Context projection', async () => {
    setAvailability({ available: false, error: 'command not found' })
    renderGate()

    fireEvent.click(await screen.findByRole('button', { name: 'Recheck' }))

    await waitFor(() => expect(rootRefreshCalls).toBe(1))
  })

  it('invalidates the shared Root Context projection after saving an execute path', async () => {
    config = { cli: { command: 'openspec' } }
    setAvailability({ available: false, error: 'command not found' })
    renderGate()

    fireEvent.change(await screen.findByRole('textbox'), {
      target: { value: '/opt/openspec/bin/openspec' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(rootRefreshCalls).toBe(1))
  })
})

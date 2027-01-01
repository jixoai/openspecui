/**
 * Orthogonal intents (updated 2026-12-23 Asia/Shanghai):
 * 1. Separate HTTP server readiness from pinned OpenSpec CLI root resolution.
 * 2. Exercise lifecycle-only WebSocket Push followed by typed HTTP Root Projection Pull.
 * 3. Preserve pinned CLI runner start/exit timing for timeout classification.
 * 4. Use file URLs and settled watcher cleanup for Windows CLI fixtures.
 * 5. Hide fixture subprocess console windows (`windowsHide`) for uniform hidden-console execution on Windows.
 *
 * Original request (2026-08-14): "在Windows平台上，执行命令总是会弹出cmd窗口，这个可否统一隐藏，你先调查一下原因"
 * Original request (2026-07-19): "设计并（必要时）实现一个 type-safe、可 checked 的
 * cold-start/rootContext HTTP+WS fixture test，隔离 pinned OpenSpec CLI。"
 * Derived requirement (2026-07-19): Checkpoint 6.11 needs bounded startup/readiness evidence.
 * Original request (2026-08-01): OpenSpecUI 7 requires the pinned OpenSpec 1.7 CLI line.
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。" — the pin moved to v1.9.0.
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。" — the pin moved to v1.11.0.
 * Original request (2026-09-03): "openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作。" — the pin moved to v1.12.0.
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。" — the pin moved to v1.13.0.
 * Original request (2026-09-17): "Openspec 1.13.1 释放了…" — in-window patch rotation moved the pin to v1.13.1.
 * Original request (2026-09-26): "Openspec 1.13.2 释放了…" — in-window patch rotation moved the pin to v1.13.2.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue" — the pin moved to v1.14.0.
 * Original request (2026-10-06): "官方发布了 v1.14.1，请按照规范更新跟进这个版本" — in-window patch rotation moved the pin to v1.14.1.
 * Original request (2026-10-16): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了" — in-window patch rotation moved the pin to v1.14.2.
 * Original request (2026-10-24): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了" — in-window patch rotation moved the pin to v1.14.3.
 * 2026-10-25 (target-openspec-cli-15-line Slice 4): the pin rotates to v1.15.0 (8e0288df)
 * opening the OpenSpecUI 15 line; pinned cold-start evidence reports the 1.15.0 CLI.
 * 2026-11-04 (update-openspec-cli-16-line): the pin rotates to v1.16.0 (27c05157) with the v16 window.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation to v1.16.1 (0fa4a970).
 * 2026-11-11 (update-openspec-cli-17): the pin rotates to v1.17.0 (579fcac5) with the v17 window;
 *   pinned cold-start evidence reports the 1.17.0 CLI.
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 *   — the pin rotates to v2.4.1 (28818247) with the v24 window; pinned cold-start evidence
 *   reports the 2.4.1 CLI.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): rotate admitted OpenSpec CLI sample literals to 2.5.0 and the accepted range copy to `>=2.5.0 <2.6.0`; identity literals only, no projection change.
 */
import {
  ConfigManager,
  type CliProjectionStateName,
  type RootContextResolvedState,
  type RootContextState,
} from '@openspecui/core'
import { createTRPCClient, createWSClient, httpBatchLink, wsLink } from '@trpc/client'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { afterEach, describe, expect, it } from 'vitest'
import WebSocket from 'ws'
import { z } from 'zod'
import { findAvailablePort } from './port-utils.js'
import { removeServerTestDirectories } from './server-test-cleanup.js'
import type { AppRouter, RunningServer } from './server.js'
import { startServer } from './server.js'

const execFileAsync = promisify(execFile)
const PINNED_OPENSPEC_COMMIT = '7c853de78c51fc31a2728296f38eae754b9798d5'
const PINNED_OPENSPEC_ROOT = resolve(import.meta.dirname, '../../../references/openspec')
const CLI_BIN = resolve(PINNED_OPENSPEC_ROOT, 'bin/openspec.js')

const temporaryDirs: string[] = []
const runningServers: RunningServer[] = []
const wsClients: Array<ReturnType<typeof createWSClient>> = []

interface RuntimePaths {
  globalSettingsPath: string
  translationCacheDatabasePath: string
}

const RunnerTraceSchema = z.object({
  phase: z.enum(['start', 'exit']),
  args: z.array(z.string()),
  at: z.number(),
  code: z.number().nullable().optional(),
  cliPath: z.string(),
})

function timeoutAfter(milliseconds: number, label: string): Promise<never> {
  return new Promise((_, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timed out waiting for ${label}.`)),
      milliseconds
    )
    timer.unref?.()
  })
}

function createDeferred<T>(): {
  promise: Promise<T>
  resolve(value: T): void
  reject(reason?: unknown): void
} {
  let resolvePromise: ((value: T) => void) | undefined
  let rejectPromise: ((reason?: unknown) => void) | undefined
  const promise = new Promise<T>((resolveNext, rejectNext) => {
    resolvePromise = resolveNext
    rejectPromise = rejectNext
  })
  return {
    promise,
    resolve(value) {
      if (!resolvePromise) throw new Error('Deferred resolver is not initialized.')
      resolvePromise(value)
    },
    reject(reason) {
      if (!rejectPromise) throw new Error('Deferred rejecter is not initialized.')
      rejectPromise(reason)
    },
  }
}

function isReadyRootState(state: RootContextState): state is RootContextState & { state: 'ready' } {
  return state.state === 'ready'
}

async function runPinnedCli(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv
): Promise<void> {
  await execFileAsync(process.execPath, [CLI_BIN, ...args], {
    cwd,
    env,
    maxBuffer: 4 * 1024 * 1024,
    timeout: 30_000,
    windowsHide: true,
  })
}

function buildFixtureEnv(dataHome: string): NodeJS.ProcessEnv {
  return {
    ...process.env,
    HOME: join(dataHome, 'home'),
    XDG_CONFIG_HOME: join(dataHome, 'config'),
    XDG_DATA_HOME: dataHome,
    XDG_STATE_HOME: join(dataHome, 'state'),
    XDG_CACHE_HOME: join(dataHome, 'cache'),
    OPEN_SPEC_INTERACTIVE: '0',
    OPENSPEC_TELEMETRY: '0',
    NO_COLOR: '1',
  }
}

async function writePinnedRunner(
  launchProject: string,
  dataHome: string,
  tracePath: string
): Promise<string> {
  const runnerPath = join(launchProject, 'pinned-openspec-runner.cjs')
  const runnerSource = `
const fs = require('node:fs')
const cliPath = ${JSON.stringify(CLI_BIN)}
const cliUrl = ${JSON.stringify(pathToFileURL(CLI_BIN).href)}
const dataHome = ${JSON.stringify(dataHome)}
const tracePath = ${JSON.stringify(tracePath)}
const args = process.argv.slice(2)
const writeTrace = (event) => fs.appendFileSync(tracePath, JSON.stringify(event) + '\\n')
writeTrace({ phase: 'start', args, at: Date.now(), cliPath })
process.env.XDG_DATA_HOME = dataHome
process.env.OPEN_SPEC_INTERACTIVE = '0'
process.env.OPENSPEC_TELEMETRY = '0'
process.env.NO_COLOR = '1'
process.on('exit', (code) => writeTrace({ phase: 'exit', args, at: Date.now(), code, cliPath }))
import(cliUrl)
`
  await writeFile(runnerPath, runnerSource, 'utf8')
  return runnerPath
}

function runtimePaths(base: string): RuntimePaths {
  return {
    globalSettingsPath: join(base, 'settings.json'),
    translationCacheDatabasePath: join(base, 'translation-cache.sqlite'),
  }
}

function rootStateReady(state: RootContextResolvedState): RootContextResolvedState & {
  state: 'ready'
} {
  if (state.state !== 'ready') {
    throw new Error(`Root Context did not become ready: ${JSON.stringify(state)}`)
  }
  return state
}

describe('pinned OpenSpec 2.4 Root Context cold start', () => {
  afterEach(async () => {
    for (const client of wsClients.splice(0)) client.close()
    await Promise.all(runningServers.splice(0).map((server) => server.close()))
    await removeServerTestDirectories(temporaryDirs.splice(0))
  })

  it('separates HTTP readiness from typed HTTP/WS Root Context readiness', async () => {
    const base = await mkdtemp(join(tmpdir(), 'openspecui-root-cold-start-'))
    temporaryDirs.push(base)
    const launchProject = join(base, 'launch')
    const planningRoot = join(base, 'planning')
    const dataHome = join(base, 'data')
    const runtimeDir = join(base, 'runtime')
    const tracePath = join(base, 'runner-trace.jsonl')
    const env = buildFixtureEnv(dataHome)
    const previousDataHome = process.env.XDG_DATA_HOME
    process.env.XDG_DATA_HOME = dataHome

    try {
      await mkdir(join(launchProject, 'openspec'), { recursive: true })
      await runPinnedCli(
        ['store', 'setup', 'plan-a', '--path', planningRoot, '--no-init-git', '--json'],
        launchProject,
        env
      )
      await writeFile(join(launchProject, 'openspec', 'config.yaml'), 'store: plan-a\n', 'utf8')
      const planningRootPath = await realpath(planningRoot)
      const runnerPath = await writePinnedRunner(launchProject, dataHome, tracePath)
      await new ConfigManager(launchProject).writeConfig({
        cli: { command: `${process.execPath} ${runnerPath}` },
      })

      const serverStartedAt = Date.now()
      const server = await startServer({
        projectDir: launchProject,
        port: await findAvailablePort(35_100, 100),
        enableWatcher: false,
        runtimePaths: runtimePaths(runtimeDir),
      })
      runningServers.push(server)
      const serverReadyAt = Date.now()
      expect(serverReadyAt - serverStartedAt).toBeLessThan(5_000)

      const healthResponse = await Promise.race([
        fetch(`${server.url}/api/health`),
        timeoutAfter(5_000, 'HTTP health readiness'),
      ])
      expect(healthResponse.ok).toBe(true)
      await expect(healthResponse.json()).resolves.toMatchObject({ status: 'ok' })

      const httpClient = createTRPCClient<AppRouter>({
        links: [httpBatchLink({ url: `${server.url}/trpc` })],
      })
      const wsClient = createWSClient({
        url: `ws://localhost:${server.port}/trpc`,
        WebSocket: WebSocket as unknown as typeof globalThis.WebSocket,
      })
      wsClients.push(wsClient)
      const typedWsClient = createTRPCClient<AppRouter>({ links: [wsLink({ client: wsClient })] })
      const wsReady = createDeferred<RootContextResolvedState & { state: 'ready' }>()
      const wsStates: CliProjectionStateName[] = []
      const wsNotices: unknown[] = []
      const subscription = typedWsClient.rootContext.subscribeProjection.subscribe(undefined, {
        async onData(notice) {
          wsNotices.push(notice)
          wsStates.push(notice.state)
          try {
            const projection = await httpClient.rootContext.readProjection.query()
            if (projection.state === 'ready' && isReadyRootState(projection.data)) {
              wsReady.resolve(projection.data)
            }
          } catch (error) {
            wsReady.reject(error)
          }
        },
        onError: wsReady.reject,
      })

      const httpQueryStartedAt = Date.now()
      const httpState = rootStateReady(
        await Promise.race([
          httpClient.rootContext.get.query(),
          timeoutAfter(20_000, 'HTTP Root Context query'),
        ])
      )
      const httpQueryFinishedAt = Date.now()
      const wsState = await Promise.race([
        wsReady.promise,
        timeoutAfter(20_000, 'WebSocket Root Context subscription'),
      ])
      subscription.unsubscribe()

      expect(httpState.data).toMatchObject({
        planningRoot: { path: planningRootPath, source: 'declared', store_id: 'plan-a' },
        storeId: 'plan-a',
        cli: { available: true, version: '2.5.0' },
      })
      expect(wsState.data).toMatchObject({
        planningRoot: { path: planningRootPath, source: 'declared', store_id: 'plan-a' },
        storeId: 'plan-a',
        cli: { available: true, version: '2.5.0' },
      })
      expect(wsStates).toContain('ready')
      expect(wsNotices.every((notice) => !Object.hasOwn(Object(notice), 'data'))).toBe(true)

      const traceContent = await readFile(tracePath, 'utf8')
      const traces = traceContent
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((line) => RunnerTraceSchema.parse(JSON.parse(line)))
      const { stdout: pinnedCommit } = await execFileAsync(
        'git',
        ['-C', PINNED_OPENSPEC_ROOT, 'rev-parse', 'HEAD'],
        { encoding: 'utf8', windowsHide: true }
      )
      expect(pinnedCommit.trim()).toBe(PINNED_OPENSPEC_COMMIT)
      expect(CLI_BIN).toBe(resolve(PINNED_OPENSPEC_ROOT, 'bin/openspec.js'))
      expect(traces.length).toBeGreaterThan(0)
      expect(traces.every((trace) => trace.cliPath === CLI_BIN)).toBe(true)
      expect(
        traces.some((trace) => trace.phase === 'start' && trace.args.includes('--version'))
      ).toBe(true)
      expect(
        traces.filter((trace) => trace.phase === 'start' && trace.args[0] === 'doctor')
      ).toHaveLength(1)
      expect(
        traces.filter((trace) => trace.phase === 'start' && trace.args[0] === 'context')
      ).toHaveLength(1)
      expect(httpQueryFinishedAt).toBeGreaterThanOrEqual(httpQueryStartedAt)
      expect(serverReadyAt).toBeLessThanOrEqual(httpQueryStartedAt)
    } finally {
      if (previousDataHome === undefined) delete process.env.XDG_DATA_HOME
      else process.env.XDG_DATA_HOME = previousDataHome
    }
  }, 60_000)
})

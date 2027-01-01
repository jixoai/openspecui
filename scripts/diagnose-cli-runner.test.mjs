/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove the plain-Node Windows diagnostic resolves an npm-style CLI shim and retires its timed-out tree.
 * 2. Distinguish a complete diagnostic report from an early child-process failure before JSON parsing.
 * 3. Hide fixture subprocess console windows (`windowsHide`) for uniform hidden-console execution on Windows.
 * 4. Compare `where.exe` evidence through canonical paths because hosted runners mix 8.3 short
 *    forms (RUNNER~1) with long forms in TEMP-derived fixture roots.
 * 5. Keep the diagnostic's fallback candidate set pinned to the Core-admitted CLI series.
 * 6. Prove the rotated mirror rejects a retired series while the 2.5 fallback spec
 *    resolves an admitted series, and keep the setup-example runner mirror on the same
 *    rotated constant.
 *
 * Original request (2026-08-14): "在Windows平台上，执行命令总是会弹出cmd窗口，这个可否统一隐藏，你先调查一下原因"
 * Original request (2026-08-04): "Make pnpm openspecui start and equivalent package scripts work on Windows."
 * Original request (2026-08-28, issue #258): diagnostic fallback probes must not report an
 *   out-of-range @latest as a working runner.
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 * Original request (2026-10-25): "开工" — rotate the mirrored CLI target series to 1.15 (target-openspec-cli-15-line Slice 1).
 * 2026-11-11 (update-openspec-cli-17): rotate the mirrored CLI target series to 1.17 and keep
 * 2026-12-07 (target/openspec-cli-2): rotate the mirror to 2.3 (OpenSpecUI 23).
 * 2027-01-01 (update-openspec-cli-25): rotate the mirrored CLI target series to 2.5 (OpenSpecUI 25);
 *   the retired-series probe samples 2.4.5 while the fallback stays on the admitted series.
 *   this parity test on the same constant.
 */
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { readWindowsProcessTable } from '../packages/core/src/child-process-tree.js'

const DIAGNOSTIC_SCRIPT = fileURLToPath(new URL('./diagnose-cli-runner.mjs', import.meta.url))
const SETUP_EXAMPLE_SCRIPT = fileURLToPath(new URL('./setup-example.ts', import.meta.url))

function canonicalWindowsPath(value) {
  try {
    return realpathSync.native(value).toLowerCase()
  } catch {
    return value.toLowerCase()
  }
}

describe('CLI runner diagnostic candidate parity', () => {
  it('pins every fallback probe to the Core-admitted CLI series with no bare spec', async () => {
    const { readFile } = await import('node:fs/promises')
    const source = await readFile(DIAGNOSTIC_SCRIPT, 'utf8')
    const { OPENSPEC_CLI_TARGET_SERIES } = await import('../packages/core/src/openspec-compat.js')

    expect(source).toContain(`const OPENSPEC_CLI_TARGET_SERIES = '${OPENSPEC_CLI_TARGET_SERIES}'`)
    // Every commandParts reference to the package must carry the pinned series; a bare
    // '@fission-ai/openspec' spec would probe @latest, which the gate can block.
    expect(source).not.toMatch(/'@fission-ai\/openspec'/)
  })

  it('rejects a retired 2.4 probe resolution while the rotated 2.5 fallback spec stays admitted', async () => {
    const { readFile } = await import('node:fs/promises')
    const source = await readFile(DIAGNOSTIC_SCRIPT, 'utf8')
    const { classifyOpenSpecCliVersion, OPENSPEC_CLI_TARGET_SERIES } = await import(
      '../packages/core/src/openspec-compat.js'
    )

    // The rotated mirror builds its fallback spec from the admitted series only; a stale
    // 1.13 mirror spec must not survive the constants rotation.
    expect(OPENSPEC_CLI_TARGET_SERIES).toBe('2.5')
    expect(source).toContain(
      'const OPENSPEC_CLI_FALLBACK_SPEC = `@fission-ai/openspec@${OPENSPEC_CLI_TARGET_SERIES}`'
    )
    expect(source).not.toContain('@fission-ai/openspec@2.3')
    expect(source).not.toContain('@fission-ai/openspec@2.4')
    expect(source).not.toContain("'2.3'")

    // A probe that resolves the retired 1.13 series reports a version the gate blocks,
    // while the pinned fallback resolves the admitted current series.
    expect(classifyOpenSpecCliVersion('2.4.5')).toMatchObject({
      status: 'unsupported',
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion(`${OPENSPEC_CLI_TARGET_SERIES}.0`)).toMatchObject({
      status: 'current',
      recommended: true,
      blocksCoreInteractions: false,
    })
  })

  it('keeps the setup-example runner mirror on the Core-admitted CLI series', async () => {
    const { readFile } = await import('node:fs/promises')
    const source = await readFile(SETUP_EXAMPLE_SCRIPT, 'utf8')
    const { OPENSPEC_CLI_TARGET_SERIES } = await import('../packages/core/src/openspec-compat.js')

    // The example npx runner mirrors the same rotated constant; a divergent mirror would
    // scaffold an example the compatibility gate blocks.
    expect(source).toContain(`const OPENSPEC_CLI_TARGET_SERIES = '${OPENSPEC_CLI_TARGET_SERIES}'`)
  })
})

describe.runIf(process.platform === 'win32')('CLI runner diagnostic portability', () => {
  it('resolves openspec.cmd without cmd.exe argv parsing and retires every timed-out descendant', async () => {
    const fixtureRoot = mkdtempSync(join(tmpdir(), 'openspecui-cli-diagnostic-'))
    try {
      const shim = join(fixtureRoot, 'openspec.cmd')
      const entry = join(fixtureRoot, 'node_modules', 'openspec', 'bin', 'openspec.js')
      const pidFile = join(fixtureRoot, 'pids.txt')
      mkdirSync(dirname(entry), { recursive: true })
      writeFileSync(
        shim,
        '@ECHO off\r\n"%~dp0\\node.exe" "%~dp0\\node_modules\\openspec\\bin\\openspec.js" %*\r\n'
      )
      writeFileSync(
        entry,
        [
          "const { spawn } = require('node:child_process')",
          "const { appendFileSync } = require('node:fs')",
          "const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1_000)'], { windowsHide: true })",
          'appendFileSync(process.env.OPENSPECUI_DIAGNOSTIC_PID_FILE, `${process.pid}\\n${child.pid}\\n`)',
          'setInterval(() => {}, 1_000)',
        ].join(';')
      )

      const diagnosticEnv = {
        ...process.env,
        OPENSPECUI_CLI_PROBE_TIMEOUT_MS: '300',
        OPENSPECUI_DIAGNOSTIC_PID_FILE: pidFile,
        Path: `${fixtureRoot};${process.env.Path ?? process.env.PATH ?? ''}`,
      }
      delete diagnosticEnv.PATH
      const whereResult = spawnSync('where.exe', ['openspec'], {
        encoding: 'utf8',
        env: diagnosticEnv,
        windowsHide: true,
      })
      const whereCandidates = whereResult.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
      expect(
        whereCandidates.some((line) => canonicalWindowsPath(line) === canonicalWindowsPath(shim)),
        `${whereResult.stderr}\ncandidates: ${whereCandidates.join('\n')}`
      ).toBe(true)
      const result = spawnSync(process.execPath, [DIAGNOSTIC_SCRIPT, '--no-network', '--json'], {
        cwd: process.cwd(),
        encoding: 'utf8',
        env: diagnosticEnv,
        timeout: 30_000,
        windowsHide: true,
      })

      const processEvidence = JSON.stringify(
        {
          error: result.error?.message,
          signal: result.signal,
          status: result.status,
          stderr: result.stderr,
          stdout: result.stdout,
        },
        null,
        2
      )
      expect(result.error, processEvidence).toBeUndefined()
      expect(result.signal, processEvidence).toBeNull()
      expect(result.status, result.stderr).toBe(1)
      expect(result.stdout, processEvidence).not.toBe('')
      const report = JSON.parse(result.stdout)
      expect(report.attempts).toEqual(
        expect.arrayContaining([expect.objectContaining({ command: 'openspec', timedOut: true })])
      )
      expect(existsSync(pidFile), JSON.stringify(report, null, 2)).toBe(true)
      const trackedPids = readFileSync(pidFile, 'utf8').trim().split(/\r?\n/).map(Number)
      expect(trackedPids.length).toBeGreaterThanOrEqual(2)
      const rows = await readWindowsProcessTable()
      expect(trackedPids.filter((pid) => rows.some((row) => row.ProcessId === pid))).toEqual([])
    } finally {
      rmSync(fixtureRoot, { force: true, recursive: true })
    }
  }, 35_000)
})

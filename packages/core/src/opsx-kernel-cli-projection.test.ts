/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove OPSX Change enumeration comes from the executable typed OpenSpec CLI contract.
 * 2. Prove physical Change directories remain invalidation evidence rather than projected business truth.
 * 3. Preserve the exact Store-selected CLI payload and process evidence in the retained projection.
 * 4. Prove aggregate CLI projections submit entity work lazily instead of monopolizing admission.
 * 5. Preserve cross-platform schema-template paths in executable CLI fixtures.
 * 6. Prove the capability-gated batch status transport replaces only the transport:
 *    one `status --all` spawn, per-change projections identical to the serial path, per-change
 *    failure entries kept as that change's evidence, and non-admitted (retired 1.11)
 *    sessions still on the serial path.
 * 7. Prove the OpenSpec 1.12+ validate findings transport stays behind the derived
 *    `findingsReport` capability: a non-admitted session never receives `--report`
 *    argv, an admitted session decodes findings and request-failure envelopes through
 *    their own schemas, and the findings document never claims full-report truth.
 * Original request (2026-08-05): "Continue the Windows adaptation and fix equivalent failures together."
 *
 * Original request (2026-07-26): "最终计算结果本质是来自于 OpenSpec CLI 所提供的内容。"
 * Original request (2026-07-31): "系统性地进行修复，因为List页面也有类似的问题。所有可能其它页面都有类似的问题。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-09-17): "Openspec 1.13.1 释放了…" — change-list nested/warnings projection (update-openspec-cli-1131 Slice 2).
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue" — admitted/retired fixture versions rotate with the v14 window.
 * 2026-10-25 (target-openspec-cli-15-line Slice 4): the capability-transport fixture pair
 * rotates to the admitted 1.15 line (admitted 1.15.0, retired 1.14.0) per the v15 window.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates the same fixture pair to the v16 window:
 *   admitted 1.16.0, retired 1.15.0, and the series gate narrows to `startsWith('1.16')`.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): the same fixture pair rotates to the v17 window —
 *   admitted 1.17.0, retired 1.16.0, and the series gate narrows to `startsWith('1.17')`.
 * 2026-12-07 (target/openspec-cli-2): the admitted sample rotated to 2.3.0.
 * 2026-12-13 (update-openspec-cli-24): the admitted sample rotates to 2.4.1 and the non-admitted
 *   sample to the just-retired 2.3.0; the fake gates narrow to `startsWith('2.4')`.
 * 2026-12-23 (update-openspec-cli-242): the admitted sample rotates to 2.4.2; 2.3.0 stays below-admitted.
 * 2027-01-01 (update-openspec-cli-25): rotate admitted OpenSpec CLI sample literals to 2.5.0, the fake gates to `startsWith('2.5')`, and the accepted range copy to `>=2.5.0 <2.6.0`; identity literals only, no projection change.
 */
import { readFileSync } from 'node:fs'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanupTempDir } from './__tests__/test-utils.js'
import { CliExecutor } from './cli-executor.js'
import { CliProjectionCommandError } from './cli-projection.js'
import { ConfigManager } from './config.js'
import { OpsxKernel } from './opsx-kernel.js'
import type { ChangeStatus } from './opsx-types.js'
import { RuntimeInvalidationIndex } from './runtime-invalidation.js'

const tempDirs: string[] = []

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map(cleanupTempDir))
})

describe('OpsxKernel CLI Change-list projection', () => {
  it('projects the executable CLI list instead of the physical directory inventory', async () => {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-opsx-list-'))
    tempDirs.push(projectDir)
    await mkdir(join(projectDir, 'openspec', 'changes', 'physical-only'), { recursive: true })

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeFile(
      cliPath,
      `
const args = process.argv.slice(2)
if (args.includes('--version')) {
  console.log('1.6.0')
  process.exit(0)
}
if (args[0] !== 'list' || !args.includes('--json')) process.exit(2)
const storeIndex = args.indexOf('--store')
const storeId = storeIndex >= 0 ? args[storeIndex + 1] : undefined
console.log(JSON.stringify({
  changes: [{
    name: 'cli-owned',
    completedTasks: 1,
    totalTasks: 2,
    lastModified: '2026-07-27T00:00:00.000Z',
    status: 'in-progress',
  }],
  root: { path: process.cwd(), source: storeId ? 'store' : 'nearest', store_id: storeId },
  status: [],
}))
`.trimStart(),
      'utf8'
    )
    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const kernel = new OpsxKernel(
      projectDir,
      new CliExecutor(config, projectDir),
      new RuntimeInvalidationIndex(),
      { store: 'shared' }
    )

    try {
      const projection = await kernel.readChangeListProjection()

      expect(projection.value).toEqual(['cli-owned'])
      expect(projection.value).not.toContain('physical-only')
      expect(projection.evidence).toMatchObject({
        success: true,
        stderr: '',
        exitCode: 0,
        payload: {
          changes: [{ name: 'cli-owned', completedTasks: 1, totalTasks: 2 }],
          root: { source: 'store', store_id: 'shared' },
        },
        diagnostics: [],
      })
      expect(projection.evidence.stdout).toContain('"cli-owned"')
    } finally {
      kernel.dispose()
    }
  })
})

describe('OpsxKernel change-list namespace projection (OpenSpec 1.13.1)', () => {
  const areaWarning = {
    code: 'nested_change_directory',
    name: 'area',
    nested: ['area/alpha', 'area/beta'],
    message:
      'openspec/changes/area is not a change; it wraps nested change directories area/alpha and area/beta.',
  }

  /**
   * Fake `openspec list --json` executable over a physical fixture. The namespace root has
   * no tasks.md (Round-A N3): upstream computes task fields through the same code path, so
   * 0/0 is the typical shape, never a guarantee the projection may rely on.
   */
  async function createNamespaceKernel(changes: unknown[], warnings?: unknown[]) {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-opsx-list-nested-'))
    tempDirs.push(projectDir)
    await mkdir(join(projectDir, 'openspec', 'changes', 'area', 'alpha'), { recursive: true })
    await mkdir(join(projectDir, 'openspec', 'changes', 'real-change'), { recursive: true })

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeFile(
      cliPath,
      `
const args = process.argv.slice(2)
if (args.includes('--version')) {
  console.log('1.13.1')
  process.exit(0)
}
if (args[0] !== 'list' || !args.includes('--json')) process.exit(2)
const document = ${JSON.stringify({
        changes,
        ...(warnings ? { warnings } : {}),
        root: { path: process.cwd(), source: 'nearest' },
        status: [],
      })}
console.log(JSON.stringify(document))
`.trimStart(),
      'utf8'
    )
    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const kernel = new OpsxKernel(
      projectDir,
      new CliExecutor(config, projectDir),
      new RuntimeInvalidationIndex(),
      {}
    )
    return kernel
  }

  it('excludes structurally-nested entries from value/entries and projects warnings verbatim', async () => {
    const kernel = await createNamespaceKernel(
      [
        {
          name: 'area',
          completedTasks: 0,
          totalTasks: 0,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'no-tasks',
          nested: ['area/alpha', 'area/beta'],
        },
        {
          name: 'real-change',
          completedTasks: 2,
          totalTasks: 5,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'in-progress',
        },
      ],
      [areaWarning]
    )

    try {
      const projection = await kernel.readChangeListProjection()

      // The kernel projection boundary keeps `entries` AND the compat `value` actionable-only.
      expect(projection.value).toEqual(['real-change'])
      expect(projection.entries.map((entry) => entry.name)).toEqual(['real-change'])
      // The structural namespace-name set is the single derivation of directory identity.
      expect(projection.namespaces).toEqual(['area'])
      // Warnings ride along as display evidence with the message verbatim.
      expect(projection.warnings).toEqual([areaWarning])
    } finally {
      kernel.dispose()
    }
  })

  it('filters a nested entry even when top-level warnings are absent', async () => {
    const kernel = await createNamespaceKernel([
      {
        name: 'area',
        completedTasks: 0,
        totalTasks: 0,
        lastModified: '2026-09-17T00:00:00.000Z',
        status: 'no-tasks',
        nested: ['area/alpha'],
      },
      {
        name: 'real-change',
        completedTasks: 1,
        totalTasks: 1,
        lastModified: '2026-09-17T00:00:00.000Z',
        status: 'complete',
      },
    ])

    try {
      const projection = await kernel.readChangeListProjection()

      expect(projection.value).toEqual(['real-change'])
      expect(projection.namespaces).toEqual(['area'])
      // Absent-when-empty is preserved: no synthesized empty warnings array.
      expect(projection.warnings).toBeUndefined()
    } finally {
      kernel.dispose()
    }
  })

  it('keeps every actionable entry when warnings carry no structurally-nested match', async () => {
    // The warning message text is display evidence only; directory identity never comes
    // from parsing it, so a warning without a structural nested entry excludes nothing.
    const kernel = await createNamespaceKernel(
      [
        {
          name: 'real-change',
          completedTasks: 2,
          totalTasks: 5,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'in-progress',
        },
      ],
      [
        {
          code: 'nested_change_directory',
          name: 'ghost-directory',
          nested: ['ghost-directory/alpha'],
          message: 'A warning about a directory the entries never marked as nested.',
        },
      ]
    )

    try {
      const projection = await kernel.readChangeListProjection()

      expect(projection.value).toEqual(['real-change'])
      expect(projection.namespaces).toEqual([])
      expect(projection.warnings).toHaveLength(1)
    } finally {
      kernel.dispose()
    }
  })

  it('never binds a namespace 0/0 summary onto an actionable same-name entry (Round-B N3)', async () => {
    // Mixed hand-authored evidence: a nested entry and an actionable entry share the name
    // `area`. The actionable set is the entries Map's only content, so any join sees the
    // real change's own 2/5 facts — the namespace 0/0 can never leak through the join.
    const kernel = await createNamespaceKernel(
      [
        {
          name: 'area',
          completedTasks: 0,
          totalTasks: 0,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'no-tasks',
          nested: ['area/alpha'],
        },
        {
          name: 'area',
          completedTasks: 2,
          totalTasks: 5,
          lastModified: '2026-09-17T00:00:00.000Z',
          status: 'in-progress',
        },
      ],
      [areaWarning]
    )

    try {
      const projection = await kernel.readChangeListProjection()

      expect(projection.namespaces).toEqual(['area'])
      expect(projection.entries).toHaveLength(1)
      expect(projection.entries[0]).toMatchObject({
        name: 'area',
        completedTasks: 2,
        totalTasks: 5,
        status: 'in-progress',
      })
      expect(projection.entries[0]?.nested).toBeUndefined()
    } finally {
      kernel.dispose()
    }
  })
})

describe('OpsxKernel typed Schema and Template projections', () => {
  it('uses checked executor data instead of the raw Schema and Template helpers', async () => {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-opsx-schema-contract-'))
    tempDirs.push(projectDir)
    const schemaDir = join(projectDir, 'openspec', 'schemas', 'contract-schema')
    await mkdir(join(schemaDir, 'templates'), { recursive: true })
    await writeFile(
      join(schemaDir, 'schema.yaml'),
      [
        'name: contract-schema',
        'artifacts:',
        '  - id: proposal',
        '    generates: proposal.md',
        '    template: proposal.md',
        '    requires: []',
      ].join('\n'),
      'utf8'
    )
    await writeFile(join(schemaDir, 'templates', 'proposal.md'), '# Proposal\n', 'utf8')

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeFile(
      cliPath,
      `
const args = process.argv.slice(2)
const schemaDir = ${JSON.stringify(schemaDir)}

if (args.includes('--version')) {
  console.log('1.6.0')
  process.exit(0)
}
if (args[0] === 'schemas' && args.includes('--json')) {
  console.log(JSON.stringify([{
    name: 'contract-schema',
    description: 'Checked CLI contract schema.',
    artifacts: ['proposal'],
    source: 'project',
  }]))
  process.exit(0)
}
if (args[0] === 'schema' && args[1] === 'which' && args.includes('--json')) {
  console.log(JSON.stringify({
    name: 'contract-schema',
    source: 'project',
    path: schemaDir,
    shadows: [],
  }))
  process.exit(0)
}
if (args[0] === 'templates' && args.includes('--json')) {
  console.log(JSON.stringify({
    proposal: {
      path: ${JSON.stringify(join(schemaDir, 'templates', 'proposal.md'))},
      source: 'project',
    },
  }))
  process.exit(0)
}
process.exit(2)
`.trimStart(),
      'utf8'
    )

    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const executor = new CliExecutor(config, projectDir)
    const kernel = new OpsxKernel(projectDir, executor, new RuntimeInvalidationIndex(), {})
    const rawSchemas = vi
      .spyOn(executor, 'schemas')
      .mockRejectedValue(new Error('Kernel must not bypass contracts.schemas'))
    const rawSchemaWhich = vi
      .spyOn(executor, 'schemaWhich')
      .mockRejectedValue(new Error('Kernel must not bypass contracts.schemaWhich'))
    const rawTemplates = vi
      .spyOn(executor, 'templates')
      .mockRejectedValue(new Error('Kernel must not bypass contracts.templates'))
    const schemas = vi.spyOn(executor.contracts, 'schemas')
    const schemaWhich = vi.spyOn(executor.contracts, 'schemaWhich')
    const templates = vi.spyOn(executor.contracts, 'templates')

    try {
      const bundle = await kernel.readConfigBundleProjection()
      const templateProjection = await kernel.readTemplatesProjection('contract-schema')

      expect(bundle.value.schemas).toEqual([
        {
          name: 'contract-schema',
          description: 'Checked CLI contract schema.',
          artifacts: ['proposal'],
          source: 'project',
        },
      ])
      expect(bundle.value.schemaResolutions['contract-schema']).toMatchObject({
        path: schemaDir,
        displayPath: 'project:openspec/schemas/contract-schema',
      })
      expect(templateProjection.value).toEqual({
        proposal: {
          path: join(schemaDir, 'templates', 'proposal.md'),
          displayPath: 'project:openspec/schemas/contract-schema/templates/proposal.md',
          source: 'project',
        },
      })
      expect(templateProjection.evidence).toMatchObject({
        success: true,
        stderr: '',
        exitCode: 0,
        payload: {
          proposal: {
            path: join(schemaDir, 'templates', 'proposal.md'),
            source: 'project',
          },
        },
        diagnostics: [],
      })
      expect(templateProjection.evidence.stdout).toContain('proposal.md')
      expect(schemas).toHaveBeenCalledOnce()
      expect(schemaWhich).toHaveBeenCalledWith('contract-schema')
      expect(templates).toHaveBeenCalledWith('contract-schema')
      expect(rawSchemas).not.toHaveBeenCalled()
      expect(rawSchemaWhich).not.toHaveBeenCalled()
      expect(rawTemplates).not.toHaveBeenCalled()
    } finally {
      kernel.dispose()
    }
  })
})

describe('OpsxKernel aggregate CLI admission', () => {
  it('submits Status reads lazily so later critical CLI work can enter between entities', async () => {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-opsx-status-admission-'))
    tempDirs.push(projectDir)
    const changes = ['change-a', 'change-b', 'change-c']
    await mkdir(join(projectDir, 'openspec', 'schemas'), { recursive: true })
    await Promise.all(
      changes.map((changeId) =>
        mkdir(join(projectDir, 'openspec', 'changes', changeId), { recursive: true })
      )
    )

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeFile(
      cliPath,
      `
const args = process.argv.slice(2)
const projectDir = ${JSON.stringify(projectDir)}
const changes = ${JSON.stringify(changes)}
if (args.includes('--version')) {
  console.log('1.6.0')
  process.exit(0)
}
if (args[0] === 'list' && args.includes('--json')) {
  console.log(JSON.stringify({
    changes: changes.map((name) => ({
      name,
      completedTasks: 0,
      totalTasks: 1,
      lastModified: '2026-07-31T00:00:00.000Z',
      status: 'in-progress',
    })),
    root: { path: projectDir, source: 'nearest' },
    status: [],
  }))
  process.exit(0)
}
if (args[0] === 'status' && args.includes('--json')) {
  const changeName = args[args.indexOf('--change') + 1]
  console.log(JSON.stringify({
    changeName,
    schemaName: 'spec-driven',
    planningHome: {
      kind: 'repo',
      root: projectDir,
      changesDir: projectDir + '/openspec/changes',
      defaultSchema: 'spec-driven',
    },
    changeRoot: projectDir + '/openspec/changes/' + changeName,
    artifactPaths: {},
    isPlanningComplete: false,
    isComplete: false,
    applyRequires: [],
    nextSteps: [],
    actionContext: {
      mode: 'repo-local',
      sourceOfTruth: 'repo',
      planningArtifacts: [],
      linkedContext: [],
      allowedEditRoots: [],
      requiresAffectedAreaSelection: false,
      constraints: [],
    },
    artifacts: [],
    root: { path: projectDir, source: 'nearest' },
  }))
  process.exit(0)
}
process.exit(2)
`.trimStart(),
      'utf8'
    )

    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const executor = new CliExecutor(config, projectDir)
    const kernel = new OpsxKernel(projectDir, executor, new RuntimeInvalidationIndex(), {})
    const executeStatus = executor.contracts.workflowStatus.bind(executor.contracts)
    let activeStatusCalls = 0
    let peakActiveStatusCalls = 0
    vi.spyOn(executor.contracts, 'workflowStatus').mockImplementation(async (...args) => {
      activeStatusCalls += 1
      peakActiveStatusCalls = Math.max(peakActiveStatusCalls, activeStatusCalls)
      try {
        return await executeStatus(...args)
      } finally {
        activeStatusCalls -= 1
      }
    })

    try {
      const projection = await kernel.readStatusListProjection()

      expect(projection.value.map((status) => status.changeName)).toEqual(changes)
      expect(peakActiveStatusCalls).toBe(1)
    } finally {
      kernel.dispose()
      await executor.dispose()
    }
  })
})

const BATCH_STATUS_CHANGES = ['change-a', 'change-b', 'change-c']

/**
 * Fake CLI fixture for the capability-gated batch status transport.
 *
 * Every invocation argv is appended to `cli-invocations.log` so tests assert real spawn
 * argv, not spy calls. `--version` selects the fixture line: 2.5.0 models the admitted
 * OpenSpecUI 25 session (batch capability true), while the retired 2.3.0 models a
 * non-admitted session deriving all-false capabilities. The fake rejects `status --all`
 * and `--report findings` outside the 2.5 line so any gate leak fails loudly here
 * (upstream fidelity of the boundary is proven separately by the pinned official-cli
 * fixture matrix). Marker files switch the fixture scenario:
 * - `fail-change-b`: the batch envelope carries a per-change failure entry for change-b
 *   (exit 1) and the serial per-change command fails with diagnostics + stderr + exit 7.
 * - `batch-garbage`: `status --all` prints a non-JSON document (transport failure).
 * - `batch-root-failure`: `status --all` prints the root-selection null shape (exit 1).
 * Serial `status --change <id>` and batch healthy entries derive from one shared field
 * builder so both transports publish identical per-change Status payloads.
 */
function writeBatchStatusCliFixture(
  cliPath: string,
  projectDir: string,
  version: '2.3.0' | '2.5.0'
): Promise<void> {
  return writeFile(
    cliPath,
    `
import { appendFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const args = process.argv.slice(2)
const projectDir = ${JSON.stringify(projectDir)}
const version = ${JSON.stringify(version)}
const changes = ${JSON.stringify(BATCH_STATUS_CHANGES)}
const logPath = join(projectDir, 'cli-invocations.log')

appendFileSync(logPath, JSON.stringify(args) + '\\n')

function marker(name) {
  return existsSync(join(projectDir, name))
}

function root() {
  return {
    path: projectDir,
    source: args.includes('--store') ? 'store' : 'nearest',
    store_id: args.includes('--store') ? args[args.indexOf('--store') + 1] : undefined,
    healthy: true,
    status: [],
  }
}

function statusFields(changeName, batch) {
  const done = changeName === 'change-c'
  const changeRoot = join(projectDir, 'openspec', 'changes', changeName)
  const resolved = join(changeRoot, 'proposal.md')
  const fields = {
    changeName,
    schemaName: 'spec-driven',
    planningHome: {
      kind: 'repo',
      root: projectDir,
      changesDir: join(projectDir, 'openspec', 'changes'),
      defaultSchema: 'spec-driven',
    },
    changeRoot,
    artifactPaths: {
      proposal: {
        outputPath: 'proposal.md',
        resolvedOutputPath: resolved,
        existingOutputPaths: done ? [resolved] : [],
      },
    },
    isPlanningComplete: done,
    isComplete: done,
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
      {
        id: 'proposal',
        outputPath: 'proposal.md',
        status: done ? 'done' : 'blocked',
        requires: [],
        missingDeps: done ? [] : ['proposal.md'],
      },
    ],
  }
  return batch ? fields : { ...fields, root: root() }
}

if (args.includes('--version')) {
  console.log(version)
  process.exit(0)
}

if (args[0] === 'list' && args.includes('--json')) {
  console.log(JSON.stringify({
    changes: changes.map((name) => ({
      name,
      completedTasks: 0,
      totalTasks: 1,
      lastModified: '2026-08-28T00:00:00.000Z',
      status: 'in-progress',
    })),
    root: root(),
    status: [],
  }))
  process.exit(0)
}

if (args[0] === 'status' && args.includes('--all') && args.includes('--json')) {
  if (!version.startsWith('2.5')) {
    console.error('unknown option --all')
    process.exit(2)
  }
  if (marker('batch-garbage')) {
    console.log('this is not one JSON document')
    process.exit(1)
  }
  if (marker('batch-root-failure')) {
    console.log(JSON.stringify({
      changes: [],
      root: null,
      status: [
        { severity: 'error', code: 'root-selection', message: 'No openspec root found for status.' },
      ],
    }))
    process.exit(1)
  }
  const failB = marker('fail-change-b')
  const entries = changes.map((name) =>
    name === 'change-b' && failB
      ? {
          changeName: 'change-b',
          status: [
            {
              severity: 'error',
              code: 'change-load',
              message: "Change 'change-b' failed to load.",
            },
          ],
        }
      : statusFields(name, true)
  )
  console.log(JSON.stringify({ changes: entries, root: root() }))
  process.exit(failB ? 1 : 0)
}

if (args[0] === 'status' && args.includes('--change')) {
  const changeName = args[args.indexOf('--change') + 1]
  if (changeName === 'change-b' && marker('fail-change-b')) {
    console.log(JSON.stringify({
      status: [
        {
          severity: 'error',
          code: 'change-load',
          message: "Change 'change-b' failed to load.",
        },
      ],
    }))
    console.error('fixture per-change status stderr')
    process.exit(7)
  }
  console.log(JSON.stringify(statusFields(changeName, false)))
  process.exit(0)
}

console.error('Unsupported args:', args.join(' '))
process.exit(1)
`.trimStart(),
    'utf8'
  )
}

describe('OpsxKernel capability-gated batch status transport', () => {
  interface BatchFixture {
    kernel: OpsxKernel
    executor: CliExecutor
    projectDir: string
    readInvocations: () => string[][]
    dispose: () => Promise<void>
  }

  async function prepareBatchKernel(
    version: '2.3.0' | '2.5.0',
    markers: readonly string[] = []
  ): Promise<BatchFixture> {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-opsx-batch-status-'))
    tempDirs.push(projectDir)
    await mkdir(join(projectDir, 'openspec', 'schemas'), { recursive: true })
    await Promise.all(
      BATCH_STATUS_CHANGES.map((changeId) =>
        mkdir(join(projectDir, 'openspec', 'changes', changeId), { recursive: true })
      )
    )
    await writeFile(
      join(projectDir, 'openspec', 'changes', 'change-c', 'proposal.md'),
      '# Proposal\n',
      'utf8'
    )
    await Promise.all(markers.map((marker) => writeFile(join(projectDir, marker), '', 'utf8')))

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeBatchStatusCliFixture(cliPath, projectDir, version)
    const logPath = join(projectDir, 'cli-invocations.log')

    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const executor = new CliExecutor(config, projectDir)
    const kernel = new OpsxKernel(projectDir, executor, new RuntimeInvalidationIndex(), {})
    return {
      kernel,
      executor,
      projectDir,
      readInvocations: () =>
        readFileSync(logPath, 'utf8')
          .split('\n')
          .filter((line) => line.trim().length > 0)
          .map((line) => JSON.parse(line) as string[]),
      dispose: async () => {
        kernel.dispose()
        await executor.dispose()
      },
    }
  }

  function withoutStatusEvidence(status: ChangeStatus) {
    return { ...status, provenance: { ...status.provenance, evidence: undefined } }
  }

  /** Compare projections across two temp projects by erasing the differing absolute roots. */
  function normalizeStatusForCompare(status: ChangeStatus, projectDir: string) {
    // Inside the serialized JSON, Windows separators appear in their escaped `\\` form,
    // so the search key must come from the same JSON.stringify escaping or the split
    // never matches and every absolute root survives the normalization.
    const serialized = JSON.stringify(withoutStatusEvidence(status))
    const serializedDir = JSON.stringify(projectDir).slice(1, -1)
    return JSON.parse(serialized.split(serializedDir).join('<project>'))
  }

  it('loads the status list with one status --all spawn and per-change projections identical to the serial transport', async () => {
    const batch = await prepareBatchKernel('2.5.0')
    const serial = await prepareBatchKernel('2.3.0')

    try {
      await batch.kernel.ensureStatusList()

      // One runner-resolution probe, one capability availability probe, then exactly one
      // status command: the batch spawn replaces every per-change status spawn.
      expect(batch.readInvocations()).toEqual([
        ['--version'],
        ['--version'],
        ['status', '--all', '--json'],
      ])
      const batchNames = batch.kernel.getStatusList().map((status) => status.changeName)
      expect([...batchNames].sort()).toEqual([...BATCH_STATUS_CHANGES].sort())

      await serial.kernel.ensureStatusList()
      expect(serial.readInvocations().some((argv) => argv.includes('--all'))).toBe(false)
      const serialNames = serial.kernel.getStatusList().map((status) => status.changeName)
      expect([...serialNames].sort()).toEqual([...BATCH_STATUS_CHANGES].sort())

      const byChangeName = (left: ChangeStatus, right: ChangeStatus) =>
        left.changeName.localeCompare(right.changeName)
      expect(
        batch.kernel
          .getStatusList()
          .sort(byChangeName)
          .map((status) => normalizeStatusForCompare(status, batch.projectDir))
      ).toEqual(
        serial.kernel
          .getStatusList()
          .sort(byChangeName)
          .map((status) => normalizeStatusForCompare(status, serial.projectDir))
      )

      const batchEvidence = batch.kernel.getStatus('change-a').provenance
      if (batchEvidence.kind !== 'cli') {
        throw new Error('Expected the batch status provenance to stay CLI-owned.')
      }
      expect(batchEvidence.evidence).toMatchObject({
        command: 'status',
        success: true,
        exitCode: 0,
        selector: {},
        root: { source: 'nearest' },
      })
      expect(batch.kernel.getStatus('change-c').isPlanningComplete).toBe(true)
      expect(batch.kernel.getStatus('change-a').artifacts[0]?.relativePath).toBe(
        'openspec/changes/change-a/proposal.md'
      )
    } finally {
      await batch.dispose()
      await serial.dispose()
    }
  })

  it('keeps a batch per-change failure entry as that change evidence without failing the status-list Work', async () => {
    const { kernel, readInvocations, dispose } = await prepareBatchKernel('2.5.0', [
      'fail-change-b',
    ])

    try {
      await expect(kernel.ensureStatusList()).resolves.toBeUndefined()

      const retainedNames = kernel.getStatusList().map((status) => status.changeName)
      expect(retainedNames).not.toContain('change-b')
      expect([...retainedNames].sort()).toEqual(['change-a', 'change-c'])

      // The serial per-change fallback runs only for the failed change, never for healthy ones.
      expect(
        readInvocations().filter((argv) => argv[0] === 'status' && argv.includes('--change'))
      ).toEqual([['status', '--change', 'change-b', '--json']])

      await expect(kernel.ensureStatus('change-b')).rejects.toMatchObject({
        name: 'CliProjectionCommandError',
        message: 'fixture per-change status stderr',
        cliEvidence: {
          success: false,
          exitCode: 7,
          stderr: 'fixture per-change status stderr\n',
          payload: {
            status: [
              {
                severity: 'error',
                code: 'change-load',
                message: "Change 'change-b' failed to load.",
              },
            ],
          },
        },
      })

      const work = await kernel.readStatusListProjection()
      expect(work.value.map((status) => status.changeName)).toEqual(['change-a', 'change-c'])
      expect(work.evidence.success).toBe(false)
      expect(work.evidence.exitCode).toBe(1)
      expect(work.evidence.payload).toMatchObject({
        changes: [
          { changeName: 'change-a' },
          {
            changeName: 'change-b',
            status: [
              {
                severity: 'error',
                code: 'change-load',
                message: "Change 'change-b' failed to load.",
              },
            ],
          },
          { changeName: 'change-c' },
        ],
      })
    } finally {
      await dispose()
    }
  })

  it('keeps the per-change serial transport when the batch capability is not admitted', async () => {
    // 2.3.0 is the just-retired v23 window: it derives all-false capabilities under the v24
    // admission, so even a bypassed session must keep the serial transport and never receive
    // `--all`.
    const { kernel, readInvocations, dispose } = await prepareBatchKernel('2.3.0')

    try {
      const work = await kernel.readStatusListProjection()

      expect(work.value.map((status) => status.changeName)).toEqual(BATCH_STATUS_CHANGES)
      const invocations = readInvocations()
      expect(invocations.some((argv) => argv.includes('--all'))).toBe(false)
      expect(invocations.filter((argv) => argv[0] === 'status')).toEqual([
        ['status', '--change', 'change-a', '--json'],
        ['status', '--change', 'change-b', '--json'],
        ['status', '--change', 'change-c', '--json'],
      ])
      expect(work.evidence.payload).toMatchObject({
        changes: BATCH_STATUS_CHANGES.map((name) => ({ name })),
      })
    } finally {
      await dispose()
    }
  })

  it('keeps single-change status reads on the per-change transport under admitted 2.5 sessions', async () => {
    const { kernel, readInvocations, dispose } = await prepareBatchKernel('2.5.0')

    try {
      await kernel.ensureStatus('change-a')
      const status = await kernel.readStatusProjection('change-c')

      expect(status.changeName).toBe('change-c')
      expect(status.isPlanningComplete).toBe(true)
      expect(readInvocations()).toEqual([
        ['--version'],
        ['status', '--change', 'change-a', '--json'],
        ['status', '--change', 'change-c', '--json'],
      ])
    } finally {
      await dispose()
    }
  })

  it('routes batch transport and root-selection failures through the existing error paths', async () => {
    const garbage = await prepareBatchKernel('2.5.0', ['batch-garbage'])
    try {
      await expect(garbage.kernel.ensureStatusList()).rejects.toMatchObject({
        name: 'CliProjectionCommandError',
        message: expect.stringContaining('OpenSpec CLI stdout is not one JSON document'),
      })
    } finally {
      await garbage.dispose()
    }

    const rootFailure = await prepareBatchKernel('2.5.0', ['batch-root-failure'])
    try {
      await expect(rootFailure.kernel.ensureStatusList()).rejects.toMatchObject({
        name: 'CliProjectionCommandError',
        message: 'No openspec root found for status.',
        cliEvidence: {
          success: false,
          exitCode: 1,
          diagnostics: [
            {
              severity: 'error',
              code: 'root-selection',
              message: 'No openspec root found for status.',
            },
          ],
        },
      })
    } finally {
      await rootFailure.dispose()
    }
  })
})

describe('OpsxKernel capability-gated validate findings transport', () => {
  /**
   * Fake CLI fixture for the OpenSpec 1.12+ `validate --report findings` transport.
   *
   * Every invocation argv is appended to `cli-invocations.log`. `--version` selects the
   * fixture line: `2.5.0` models the admitted session (findings capability true) while
   * the retired `2.3.0` and an unparseable version string model non-admitted sessions
   * deriving all-false capabilities. The fake rejects `--report` outside the 2.5 line
   * so any capability-gate leak fails loudly here; upstream fidelity of the retired-line
   * boundary is proven separately by the pinned official-cli fixture matrix. Marker
   * files switch the scenario:
   * - `findings-request-error`: the CLI answers the typed request-failure envelope.
   * - `findings-garbage`: `--report findings` prints a non-JSON document.
   */
  function writeFindingsCliFixture(
    cliPath: string,
    projectDir: string,
    version: '2.3.0' | '2.5.0' | 'unparseable'
  ): Promise<void> {
    return writeFile(
      cliPath,
      `
import { appendFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const args = process.argv.slice(2)
const projectDir = ${JSON.stringify(projectDir)}
const version = ${JSON.stringify(version)}
const logPath = join(projectDir, 'cli-invocations.log')

appendFileSync(logPath, JSON.stringify(args) + '\\n')

function marker(name) {
  return existsSync(join(projectDir, name))
}

if (args.includes('--version')) {
  console.log(version === 'unparseable' ? 'not.a.version' : version)
  process.exit(0)
}

if (args[0] === 'validate' && args.includes('--report')) {
  if (!version.startsWith('2.5')) {
    console.error('unknown option --report')
    process.exit(2)
  }
  if (marker('findings-garbage')) {
    console.log('this is not one JSON document')
    process.exit(1)
  }
  if (marker('findings-request-error')) {
    console.log(JSON.stringify({
      status: [
        {
          severity: 'error',
          code: 'invalid_validation_report_request',
          message: 'Report findings requires an explicit bulk scope.',
          fix: 'Add --all, --changes, --specs, or --archived.',
        },
      ],
    }))
    process.exit(1)
  }
  const scope = args.includes('--all')
    ? 'all'
    : args.includes('--changes')
      ? 'changes'
      : args.includes('--specs')
        ? 'specs'
        : 'archived'
  const storeId = args.includes('--store') ? args[args.indexOf('--store') + 1] : undefined
  console.log(JSON.stringify({
    report: { kind: 'validation-findings', version: '1.0', scope, returnedItems: 1, totalItems: 2 },
    itemFindings: [
      {
        id: 'change-with-info',
        type: 'change',
        valid: true,
        issues: [
          {
            level: 'INFO',
            path: 'missing-spec/spec.md',
            message: 'Archive would refuse this delta: missing-spec: target spec does not exist.',
          },
        ],
        durationMs: 5,
      },
    ],
    summary: {
      totals: { items: 2, passed: 2, failed: 0 },
      byType: {
        change: { items: 1, passed: 1, failed: 0 },
        spec: { items: 1, passed: 1, failed: 0 },
      },
    },
    root: {
      path: projectDir,
      source: storeId ? 'store' : 'nearest',
      store_id: storeId,
    },
  }))
  process.exit(0)
}

console.error('Unsupported args:', args.join(' '))
process.exit(1)
`.trimStart(),
      'utf8'
    )
  }

  interface FindingsFixture {
    kernel: OpsxKernel
    projectDir: string
    readInvocations: () => string[][]
    dispose: () => Promise<void>
  }

  async function prepareFindingsKernel(
    version: '2.3.0' | '2.5.0' | 'unparseable',
    options: { markers?: readonly string[]; store?: string } = {}
  ): Promise<FindingsFixture> {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-opsx-findings-'))
    tempDirs.push(projectDir)
    await mkdir(join(projectDir, 'openspec', 'changes'), { recursive: true })
    await Promise.all(
      (options.markers ?? []).map((marker) => writeFile(join(projectDir, marker), '', 'utf8'))
    )

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeFindingsCliFixture(cliPath, projectDir, version)
    const logPath = join(projectDir, 'cli-invocations.log')

    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const executor = new CliExecutor(config, projectDir)
    const kernel = new OpsxKernel(projectDir, executor, new RuntimeInvalidationIndex(), {
      ...(options.store ? { store: options.store } : {}),
    })
    return {
      kernel,
      projectDir,
      readInvocations: () =>
        readFileSync(logPath, 'utf8')
          .split('\n')
          .filter((line) => line.trim().length > 0)
          .map((line) => JSON.parse(line) as string[]),
      dispose: async () => {
        kernel.dispose()
        await executor.dispose()
      },
    }
  }

  it('loads findings through one gated spawn on an admitted 2.5 session with the Store selector forwarded', async () => {
    const { kernel, readInvocations, dispose } = await prepareFindingsKernel('2.5.0', {
      store: 'shared',
    })

    try {
      const projection = await kernel.readValidationFindingsProjection('all')

      expect(projection).toMatchObject({
        kind: 'findings',
        value: {
          report: { kind: 'validation-findings', scope: 'all', returnedItems: 1, totalItems: 2 },
          itemFindings: [
            {
              id: 'change-with-info',
              valid: true,
              issues: [{ level: 'INFO', path: 'missing-spec/spec.md' }],
            },
          ],
          // The summary stays the full-run totals (2 items), never the filtered view.
          summary: { totals: { items: 2, passed: 2, failed: 0 } },
          root: { source: 'store', store_id: 'shared' },
        },
      })
      // One runner-resolution probe, one capability availability probe, then exactly one
      // findings spawn with the selected Root's Store selector forwarded.
      expect(readInvocations()).toEqual([
        ['--version'],
        ['--version'],
        ['validate', '--all', '--report', 'findings', '--json', '--store', 'shared'],
      ])
    } finally {
      await dispose()
    }
  })

  it('maps the archived bulk scope onto the archived validate target', async () => {
    const { kernel, readInvocations, dispose } = await prepareFindingsKernel('2.5.0')

    try {
      const projection = await kernel.readValidationFindingsProjection('archived')

      expect(projection).toMatchObject({
        kind: 'findings',
        value: { report: { scope: 'archived' } },
      })
      expect(readInvocations()).toEqual([
        ['--version'],
        ['--version'],
        ['validate', '--archived', '--report', 'findings', '--json'],
      ])
    } finally {
      await dispose()
    }
  })

  it('never composes --report findings argv for a non-admitted session', async () => {
    // The retired 2.3 line: even a bypassed session derives all-false capabilities,
    // so the kernel must answer the typed refusal before any validate spawn happens.
    const retired = await prepareFindingsKernel('2.3.0')
    try {
      await expect(retired.kernel.readValidationFindingsProjection('all')).resolves.toEqual({
        kind: 'unavailable',
        capability: 'findingsReport',
      })
      // The runner-resolution and capability probes are the only spawns: no validate
      // argv was ever composed.
      expect(retired.readInvocations()).toEqual([['--version'], ['--version']])
    } finally {
      await retired.dispose()
    }

    // An unparseable version keeps the same refusal: no capability, no argv.
    const unparseable = await prepareFindingsKernel('unparseable')
    try {
      await expect(unparseable.kernel.readValidationFindingsProjection('changes')).resolves.toEqual(
        { kind: 'unavailable', capability: 'findingsReport' }
      )
      expect(unparseable.readInvocations()).toEqual([['--version'], ['--version']])
    } finally {
      await unparseable.dispose()
    }
  })

  it('keeps the CLI request-failure envelope as decoded evidence instead of throwing', async () => {
    const { kernel, dispose } = await prepareFindingsKernel('2.5.0', {
      markers: ['findings-request-error'],
    })

    try {
      const projection = await kernel.readValidationFindingsProjection('specs')

      expect(projection).toMatchObject({
        kind: 'request-failure',
        value: {
          status: [
            {
              severity: 'error',
              code: 'invalid_validation_report_request',
              fix: 'Add --all, --changes, --specs, or --archived.',
            },
          ],
        },
        evidence: { success: false, exitCode: 1 },
      })
    } finally {
      await dispose()
    }
  })

  it('routes an unparseable findings document through the existing command error path', async () => {
    const { kernel, dispose } = await prepareFindingsKernel('2.5.0', {
      markers: ['findings-garbage'],
    })

    try {
      await expect(kernel.readValidationFindingsProjection('all')).rejects.toMatchObject({
        name: 'CliProjectionCommandError',
        message: expect.stringContaining('OpenSpec CLI stdout is not one JSON document'),
      })
    } finally {
      await dispose()
    }
  })
})

describe('OpsxKernel schemas failure-envelope projection', () => {
  it('preserves a 1.9 selected-Root failure as CLI evidence instead of an empty catalog', async () => {
    const projectDir = await mkdtemp(join(tmpdir(), 'openspecui-opsx-schemas-failure-'))
    tempDirs.push(projectDir)

    const cliPath = join(projectDir, 'fake-openspec.mjs')
    await writeFile(
      cliPath,
      `
const args = process.argv.slice(2)
if (args.includes('--version')) {
  console.log('1.9.0')
  process.exit(0)
}
if (args[0] === 'schemas' && args.includes('--json')) {
  console.log(JSON.stringify({
    schemas: [],
    root: null,
    status: [
      { severity: 'error', code: 'root-selection', message: 'No openspec root found for schemas.' },
    ],
  }))
  process.exit(1)
}
process.exit(2)
`.trimStart(),
      'utf8'
    )

    const config = new ConfigManager(projectDir)
    await config.writeConfig({ cli: { command: process.execPath, args: [cliPath] } })
    const executor = new CliExecutor(config, projectDir)
    const kernel = new OpsxKernel(projectDir, executor, new RuntimeInvalidationIndex(), {})

    try {
      const bundle = await kernel.readConfigBundleProjection()
      throw new Error(`Expected the failure envelope to reject, got ${JSON.stringify(bundle)}`)
    } catch (error) {
      expect(error).toBeInstanceOf(CliProjectionCommandError)
      if (error instanceof CliProjectionCommandError) {
        expect(error.message).toContain('No openspec root found for schemas.')
        expect(error.cliEvidence.diagnostics).toEqual([
          {
            severity: 'error',
            code: 'root-selection',
            message: 'No openspec root found for schemas.',
          },
        ])
        expect(error.cliEvidence.exitCode).toBe(1)
        expect(error.cliEvidence.success).toBe(false)
      }
    } finally {
      kernel.dispose()
    }
  })
})

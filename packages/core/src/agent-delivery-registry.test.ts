/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Lock the complete pinned OpenSpec 2.5 Agent delivery registry at the public Core boundary.
 * 2. Prove capability, command format/invocation, alias, detection, setup, cleanup, migration,
 *    global skill roots, legacy roots, and IDE restart facts stay co-located.
 * 3. Prove the admitted 2.5 inventory is exactly 87 entries: 49 hand-declared upstream rows (every
 *    earlier physical fact carried forward, ten 1.14 entries included) plus 38 installer-catalog rows
 *    generated from the same `skills` package the pinned CLI depends on. The catalog half is
 *    skills-only, so 33 entries carry a command artifact and 54 do not.
 * 4. Prove version-selected inventories admit only stable 2.5.x — every retired 1.x/2.x window, the
 *    every other 2.x minor selects nothing — and declare the five-valued shared-root owner
 *    candidate set as the pinned upstream source does.
 * 5. Prove the retirement boundary: Amazon Q Developer is absent from the admitted registry and
 *    present in `RETIRED_AGENT_TOOLS` with `kiro` as its successor.
 * 6. Provide explicit mutation-resistance evidence for every load-bearing registry dimension.
 * 7. Pin Kilo Code's command-path rotation: `.kilo/command/opsx-{workflow}.md` is the current
 *    template, `.kilocode/workflows/opsx-{workflow}.md` is legacy evidence, and cleanup lists
 *    exactly the old folder's two generations (never `.kilo/command/`).
 *
 * Original request (2026-08-01): adapt the complete OpenSpec 1.7 Agent delivery protocol for OpenSpecUI 7.
 * Review correction (2026-08-02): checked mutation fixtures must not bypass fabricated-state nullability.
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-09-26): Slice 3 of the 1.13.2 patch rotation — the kilocode snapshot
 *    row and dedicated legacy/cleanup assertions rotate with the pinned adapter facts.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 *    — Slice 3 rotates the admitted series to '1.14' and adds the ten new snapshot rows.
 * Original request (2026-10-25): "开工" — Slice 2 rotates the admitted series to '1.15'
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — Slice 3 rotates the admitted series to '1.16'; 1.16 selects the byte-identical inventory
 *   (upstream AI_TOOLS unchanged) and 1.15 becomes a rejected line.
 * with zero tool changes; the 1.14 classification cases move to the retired-lines history.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): the v17 admission line rotates the admitted series to
 *   '1.17'; 1.16 becomes a rejected line and joins the typed provenance union.
 * 2026-12-13 (update-openspec-cli-24): the 2.4 admission line rotates the admitted series to '2.4' and
 *   moves '2.3' into the provenance union; the 2.3 window becomes the below-admitted boundary.
 * 2026-12-07 (update-openspec-cli-2): the 2.3 admission line rotates the admitted series to '2.3'
 *   and rebases the registry on upstream truth: 87 entries (49 hand-declared + 38 installer
 *   catalog), Amazon Q Developer retired into `RETIRED_AGENT_TOOLS`, and command artifacts kept
 *   only as legacy evidence because 2.0 stopped emitting them.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): rotate the admitted series to '2.5'; 2.4 joins the provenance
 *   union and becomes a rejected line; goose and zencoder become universal shared-delivery facts.
 */

import { describe, expect, it } from 'vitest'
import type { AgentProvenanceCliSeries } from './agent-delivery-registry.js'
import {
  AGENT_DELIVERY_REGISTRY,
  findRetiredAgentTool,
  openSpecCliSeriesGeneratesCommands,
  parseOpenSpecCliSeries,
  RETIRED_AGENT_TOOLS,
  selectAgentDeliveryRegistry,
  SHARED_AGENTS_SKILLS_OWNER_CANDIDATES,
  SHARED_AGENTS_SKILLS_ROOT,
  SHARED_SKILLS_TARGET_MARKER,
} from './agent-delivery-registry.js'
import { INSTALLER_CATALOG_TOOLS } from './installer-catalog-tools.js'
import { AI_TOOLS, type ToolConfig } from './tool-config.js'

type ExpectedTool = readonly [
  id: string,
  label: string,
  skillsDir: string | null,
  capability: ToolConfig['capability'],
  commandPath: string | null,
  commandFormat: ToolConfig['command'] extends infer Command
    ? Command extends { format: infer Format }
      ? Format | null
      : null
    : null,
  invocationStyle: 'flat' | 'namespaced' | null,
  invocationPrefix: '@' | '/' | null,
]

/** Admitted inventory size: 49 hand-declared rows plus the 38 generated catalog rows. */
const HAND_DECLARED_ENTRY_COUNT = 49
const CATALOG_ENTRY_COUNT = 38
const ADMITTED_ENTRY_COUNT = HAND_DECLARED_ENTRY_COUNT + CATALOG_ENTRY_COUNT

/** Delivery split inside the admitted inventory: 2.0 stopped emitting command files. */
const COMMAND_ARTIFACT_ENTRY_COUNT = 33
const COMMANDLESS_ENTRY_COUNT = ADMITTED_ENTRY_COUNT - COMMAND_ARTIFACT_ENTRY_COUNT

/**
 * The hand-declared half of the admitted inventory in official order. The generated catalog half
 * is asserted separately against `INSTALLER_CATALOG_TOOLS`, so this table pins exactly the rows a
 * human transcribed from upstream and nothing else.
 */
const HAND_DECLARED_REGISTRY = [
  ['amp', 'Amp', '.agents', 'none', null, null, null, null],
  [
    'antigravity',
    'Antigravity',
    '.agents',
    'adapter-backed',
    '.agents/workflows/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'atomcode',
    'AtomCode',
    '.atomcode',
    'adapter-backed',
    '.atomcode/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'auggie',
    'Auggie (Augment CLI)',
    '.augment',
    'adapter-backed',
    '.augment/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'bob',
    'IBM Bob',
    '.bob',
    'adapter-backed',
    '.bob/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'claude',
    'Claude Code',
    '.claude',
    'adapter-backed',
    '.claude/commands/opsx/{workflow}.md',
    'markdown',
    'namespaced',
    '/',
  ],
  [
    'cline',
    'Cline',
    '.cline',
    'adapter-backed',
    '.clinerules/workflows/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'command-code',
    'Command Code',
    '.commandcode',
    'adapter-backed',
    '.commandcode/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  ['codeartsagent', 'CodeArts', '.codeartsdoer', 'none', null, null, null, null],
  ['codex', 'Codex', '.agents', 'skills-invocable', null, null, null, null],
  ['dsh', 'DeepSeek Harness', '.dsh', 'none', null, null, null, null],
  [
    'devin',
    'Devin Desktop (formerly Windsurf)',
    '.devin',
    'adapter-backed',
    '.devin/workflows/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  ['forgecode', 'ForgeCode', '.forge', 'none', null, null, null, null],
  [
    'codebuddy',
    'CodeBuddy Code (CLI)',
    '.codebuddy',
    'adapter-backed',
    '.codebuddy/commands/opsx/{workflow}.md',
    'markdown',
    'namespaced',
    '/',
  ],
  [
    'codestudio',
    'Code Studio',
    '.codestudio',
    'adapter-backed',
    '.codestudio/prompts/opsx-{workflow}.prompt.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'continue',
    'Continue',
    '.continue',
    'adapter-backed',
    '.continue/prompts/opsx-{workflow}.prompt',
    'markdown',
    'flat',
    '/',
  ],
  [
    'costrict',
    'CoStrict',
    '.cospec',
    'adapter-backed',
    '.cospec/openspec/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'crush',
    'Crush',
    '.crush',
    'adapter-backed',
    '.crush/commands/opsx/{workflow}.md',
    'markdown',
    'namespaced',
    '/',
  ],
  [
    'cursor',
    'Cursor',
    '.cursor',
    'adapter-backed',
    '.cursor/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'easycode',
    'EasyCode',
    '.easycode',
    'adapter-backed',
    '.easycode/commands/opsx/{workflow}.toml',
    'toml',
    'namespaced',
    '/',
  ],
  [
    'factory',
    'Factory Droid',
    '.factory',
    'adapter-backed',
    '.factory/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'gemini',
    'Gemini CLI',
    '.gemini',
    'adapter-backed',
    '.gemini/commands/opsx/{workflow}.toml',
    'toml',
    'namespaced',
    '/',
  ],
  [
    'gigacode',
    'GigaCode',
    '.gigacode',
    'adapter-backed',
    '.gigacode/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'github-copilot',
    'GitHub Copilot',
    '.github',
    'adapter-backed',
    '.github/prompts/opsx-{workflow}.prompt.md',
    'markdown',
    'flat',
    '/',
  ],
  ['grok', 'Grok Build', '.grok', 'none', null, null, null, null],
  ['gsd', 'GSD', '.agents', 'skills-invocable', null, null, null, null],
  ['hermes', 'Hermes Agent', '.hermes', 'none', null, null, null, null],
  [
    'iflow',
    'iFlow',
    '.iflow',
    'adapter-backed',
    '.iflow/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'junie',
    'Junie',
    '.junie',
    'adapter-backed',
    '.junie/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'kilocode',
    'Kilo Code',
    '.kilocode',
    'adapter-backed',
    '.kilo/command/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  ['kimi', 'Kimi Code', '.kimi-code', 'none', null, null, null, null],
  [
    'kiro',
    'Kiro',
    '.kiro',
    'adapter-backed',
    '.kiro/prompts/opsx-{workflow}.prompt.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'lingma',
    'Lingma',
    '.lingma',
    'adapter-backed',
    '.lingma/commands/opsx/{workflow}.md',
    'markdown',
    'namespaced',
    '/',
  ],
  ['minimax-code', 'MiniMax Code', null, 'skills-invocable', null, null, null, null],
  ['vibe', 'Mistral Vibe', '.vibe', 'none', null, null, null, null],
  [
    'oh-my-pi',
    'Oh My Pi',
    '.omp',
    'adapter-backed',
    '.omp/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'opencode',
    'OpenCode',
    '.opencode',
    'adapter-backed',
    '.opencode/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  ['pi', 'Pi', '.pi', 'adapter-backed', '.pi/prompts/opsx-{workflow}.md', 'markdown', 'flat', '/'],
  [
    'codeassistant',
    'SourceCraft Code Assistant',
    '.codeassistant',
    'adapter-backed',
    '.codeassistant/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'qoder',
    'Qoder',
    '.qoder',
    'adapter-backed',
    '.qoder/commands/opsx/{workflow}.md',
    'markdown',
    'namespaced',
    '/',
  ],
  [
    'qwen',
    'Qwen Code',
    '.qwen',
    'adapter-backed',
    '.qwen/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  ['rovodev', 'Rovo Dev CLI', '.rovodev', 'skills-invocable', null, null, null, null],
  [
    'roocode',
    'Zoo Code',
    '.roo',
    'adapter-backed',
    '.roo/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  [
    'trae',
    'Trae',
    '.trae',
    'adapter-backed',
    '.trae/commands/opsx-{workflow}.md',
    'markdown',
    'flat',
    '/',
  ],
  ['veai', 'Veai', '.veai', 'none', null, null, null, null],
  ['warp', 'Warp', '.warp', 'skills-invocable', null, null, null, null],
  ['zed', 'Zed Agent', '.agents', 'none', null, null, null, null],
  [
    'zcode',
    'ZCode',
    '.zcode',
    'adapter-backed',
    '.zcode/commands/opsx/{workflow}.md',
    'markdown',
    'namespaced',
    '/',
  ],
  ['agents', 'Shared .agents skills', '.agents', 'skills-invocable', null, null, null, null],
] as const satisfies readonly ExpectedTool[]

function registryEntry(registry: readonly ToolConfig[], toolId: string): ToolConfig | undefined {
  return registry.find((tool) => tool.value === toolId)
}

function requireRegistryEntry(registry: readonly ToolConfig[], toolId: string): ToolConfig {
  const tool = registryEntry(registry, toolId)
  if (!tool) throw new Error(`Missing required Agent registry fixture: ${toolId}`)
  return tool
}

function projectRegistry(registry: readonly ToolConfig[]): ExpectedTool[] {
  return registry.map((tool) => [
    tool.value,
    tool.name,
    tool.skillsDir,
    tool.capability,
    tool.command?.pathTemplate ?? null,
    tool.command?.format ?? null,
    tool.command?.invocation.style ?? null,
    tool.command?.invocation.prefix ?? null,
  ])
}

const ANTIGRAVITY_111_MIGRATION = [
  { from: '.agent', to: '.agents', needsConsent: false, timing: 'after-generation' },
] as const

const CATALOG_TOOL_VALUES: ReadonlySet<string> = new Set(
  INSTALLER_CATALOG_TOOLS.map((tool) => tool.value)
)

/**
 * Project the generated catalog half as it must appear in the registry: plain skills targets that
 * carry no command artifact, because OpenSpec 2.0 stopped writing command files for any tool.
 */
function projectCatalogHalf(registry: readonly ToolConfig[]): readonly unknown[] {
  return registry
    .filter((tool) => CATALOG_TOOL_VALUES.has(tool.value))
    .map((tool) => [
      tool.value,
      tool.name,
      tool.skillsDir,
      tool.globalSkillsDir ?? null,
      tool.detectionPaths ?? null,
      tool.capability,
      tool.command,
    ])
}

function expectedCatalogHalf(): readonly unknown[] {
  return INSTALLER_CATALOG_TOOLS.map((tool) => [
    tool.value,
    tool.name,
    tool.skillsDir,
    tool.globalSkillsDir,
    tool.detectionPaths,
    'none',
    null,
  ])
}

function assertPinnedRegistry(registry: readonly ToolConfig[]): void {
  expect(registry).toHaveLength(ADMITTED_ENTRY_COUNT)
  expect(new Set(registry.map((tool) => tool.value)).size).toBe(ADMITTED_ENTRY_COUNT)

  // The hand-declared half mirrors the official order exactly.
  expect(projectRegistry(registry.slice(0, HAND_DECLARED_ENTRY_COUNT))).toEqual(
    HAND_DECLARED_REGISTRY
  )
  // The generated half is carried losslessly: identity, skills root, detection, capability, and
  // the absence of a command artifact all come straight from the installer catalog.
  expect(projectCatalogHalf(registry)).toEqual(expectedCatalogHalf())
  expect(registry.filter((tool) => CATALOG_TOOL_VALUES.has(tool.value)).length).toBe(
    CATALOG_ENTRY_COUNT
  )

  // Every admitted row states a complete identity and a closed-set capability.
  for (const tool of registry) {
    expect(tool.value).toBeTruthy()
    expect(tool.name).toBeTruthy()
    expect(tool.successLabel).toBeTruthy()
    expect(tool.available).toBe(true)
    expect(['adapter-backed', 'skills-invocable', 'none']).toContain(tool.capability)
    // A command artifact only ever belongs to an adapter-backed tool.
    if (tool.command) expect(tool.capability).toBe('adapter-backed')
  }

  expect(registry.filter((tool) => tool.command)).toHaveLength(COMMAND_ARTIFACT_ENTRY_COUNT)
  expect(registry.filter((tool) => !tool.command)).toHaveLength(COMMANDLESS_ENTRY_COUNT)

  expect(registry.filter((tool) => tool.requiresIdeRestart).map((tool) => tool.value)).toEqual([
    ...EXPECTED_RESTART_TOOLS,
  ])

  // MiniMax Code is the only tool whose skills inventory is user-global-only.
  expect(registry.filter((tool) => tool.skillsDir === null).map((tool) => tool.value)).toEqual([
    'minimax-code',
  ])

  expect(registryEntry(registry, 'agents')).toEqual(
    expect.objectContaining({
      available: true,
      skillsDir: '.agents',
      detectionPaths: ['.agents/skills'],
      capability: 'skills-invocable',
    })
  )
  expect(registryEntry(registry, 'github-copilot')?.detectionPaths).toEqual([
    '.github/copilot-instructions.md',
    '.github/instructions',
    '.github/workflows/copilot-setup-steps.yml',
    '.github/prompts',
    '.github/agents',
    '.github/skills',
    '.github/.mcp.json',
  ])
  expect(registryEntry(registry, 'hermes')).toEqual(
    expect.objectContaining({
      detectionPaths: ['.hermes', 'HERMES.md', '.hermes.md'],
      setupNote: expect.stringContaining('skills.external_dirs'),
    })
  )
  expect(registryEntry(registry, 'kimi')).toEqual(
    expect.objectContaining({
      detectionPaths: ['.kimi-code', '.kimi'],
      migrations: [{ from: '.kimi', to: '.kimi-code', needsConsent: false }],
    })
  )
  expect(registryEntry(registry, 'devin')).toEqual(
    expect.objectContaining({
      detectionPaths: ['.devin', '.windsurf'],
      aliases: ['windsurf'],
      migrations: [{ from: '.windsurf', to: '.devin', needsConsent: true }],
    })
  )
  expect(registryEntry(registry, 'codex')).toEqual(
    expect.objectContaining({
      skillsDir: '.agents',
      legacySkillsDirs: ['.codex'],
      detectionPaths: ['.agents/skills', '.codex/skills'],
      // Upstream migrates Codex after the replacement is generated so divergent
      // legacy files are kept rather than overwritten.
      migrations: [
        { from: '.codex', to: '.agents', needsConsent: false, timing: 'after-generation' },
      ],
    })
  )
  expect(registryEntry(registry, 'codex')?.cleanup).toEqual(
    expect.objectContaining({
      kind: 'managed-global-prompts',
      managedFiles: expect.objectContaining({
        'opsx-explore.md': ['explore'],
        'opsx-bulk-archive.md': ['bulk-archive'],
      }),
    })
  )
  // Kilo Code's command delivery rotated to `.kilo/command/` while skills stay under
  // `.kilocode`. The former command path is legacy evidence and cleanup covers exactly the
  // old folder's two generations — never the live folder.
  expect(registryEntry(registry, 'kilocode')).toEqual(
    expect.objectContaining({
      skillsDir: '.kilocode',
      requiresIdeRestart: true,
      command: expect.objectContaining({
        pathTemplate: '.kilo/command/opsx-{workflow}.md',
        legacyPathTemplates: ['.kilocode/workflows/opsx-{workflow}.md'],
      }),
    })
  )
  expect(registryEntry(registry, 'kilocode')?.cleanup).toEqual({
    kind: 'project-patterns',
    patterns: ['.kilocode/workflows/opsx-*.md', '.kilocode/workflows/openspec-*.md'],
  })
  expect(registryEntry(registry, 'minimax-code')).toEqual(
    expect.objectContaining({
      available: true,
      skillsDir: null,
      globalSkillsDir: '.minimax',
      capability: 'skills-invocable',
    })
  )
  expect(registryEntry(registry, 'rovodev')).toEqual(
    expect.objectContaining({
      skillsDir: '.rovodev',
      detectionPaths: ['.rovodev/skills', '.rovodev'],
      capability: 'skills-invocable',
    })
  )
  expect(registryEntry(registry, 'command-code')?.command).toEqual(
    expect.objectContaining({
      pathTemplate: '.commandcode/commands/opsx-{workflow}.md',
      format: 'markdown',
    })
  )
  // Antigravity's current roots live at the shared `.agents` root while `.agent` stays
  // readable for detection and migrates only after replacement generation.
  expect(registryEntry(registry, 'antigravity')).toEqual(
    expect.objectContaining({
      skillsDir: '.agents',
      legacySkillsDirs: ['.agent'],
      detectionPaths: ['.agent', '.agents/workflows'],
      command: expect.objectContaining({
        pathTemplate: '.agents/workflows/opsx-{workflow}.md',
        format: 'markdown',
      }),
      migrations: [...ANTIGRAVITY_111_MIGRATION],
      requiresIdeRestart: true,
    })
  )
  // Cleanup stays scoped to pre-opsx filenames under the former root:
  // upstream never lists the shared root because users may keep their own files there.
  expect(registryEntry(registry, 'antigravity')?.cleanup).toEqual({
    kind: 'project-patterns',
    patterns: ['.agent/workflows/openspec-*.md'],
  })
  // Zed Agent ships from the 1.10 line (provenance kept typed): skills-only, shared root,
  // no command adapter, no restart fact.
  expect(registryEntry(registry, 'zed')).toEqual(
    expect.objectContaining({
      name: 'Zed Agent',
      available: true,
      successLabel: 'Zed Agent',
      skillsDir: '.agents',
      detectionPaths: ['.zed', '.agents/skills'],
      capability: 'none',
      command: null,
      minCliSeries: '1.10',
    })
  )
  expect(registryEntry(registry, 'zed')?.requiresIdeRestart).toBeUndefined()
  // SourceCraft Code Assistant enters with 1.12 and carries forward on the admitted 2.5 line:
  // description-only YAML commands under the default `.codeassistant` detection root,
  // natural-language skill references (upstream `NATURAL_LANGUAGE_SKILL_TOOLS`, like rovodev
  // — but with command files, unlike rovodev), no IDE restart fact, no cleanup, no migrations.
  expect(registryEntry(registry, 'codeassistant')).toEqual(
    expect.objectContaining({
      name: 'SourceCraft Code Assistant',
      available: true,
      successLabel: 'SourceCraft Code Assistant',
      skillsDir: '.codeassistant',
      capability: 'adapter-backed',
      command: expect.objectContaining({
        pathTemplate: '.codeassistant/commands/opsx-{workflow}.md',
        format: 'markdown',
      }),
      minCliSeries: '1.12',
    })
  )
  expect(registryEntry(registry, 'codeassistant')?.detectionPaths).toBeUndefined()
  expect(registryEntry(registry, 'codeassistant')?.requiresIdeRestart).toBeUndefined()
  expect(registryEntry(registry, 'codeassistant')?.cleanup).toBeUndefined()
  expect(registryEntry(registry, 'codeassistant')?.migrations).toBeUndefined()
  expect(registryEntry(registry, 'codeassistant')?.legacySkillsDirs).toBeUndefined()
  // The Bob Shell rebrand keeps id and physical roots unchanged.
  expect(registryEntry(registry, 'bob')).toEqual(
    expect.objectContaining({
      name: 'IBM Bob',
      successLabel: 'IBM Bob',
      skillsDir: '.bob',
      capability: 'adapter-backed',
      command: expect.objectContaining({
        pathTemplate: '.bob/commands/opsx-{workflow}.md',
      }),
    })
  )
  // The ten 1.14 entries carry exactly the pinned upstream physical facts.
  expect(registryEntry(registry, 'amp')).toEqual(
    expect.objectContaining({
      name: 'Amp',
      available: true,
      successLabel: 'Amp',
      skillsDir: '.agents',
      detectionPaths: ['.amp', '.agents/skills'],
      capability: 'none',
      command: null,
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'amp')?.requiresIdeRestart).toBeUndefined()
  expect(registryEntry(registry, 'atomcode')).toEqual(
    expect.objectContaining({
      skillsDir: '.atomcode',
      capability: 'adapter-backed',
      command: expect.objectContaining({
        pathTemplate: '.atomcode/commands/opsx-{workflow}.md',
        format: 'markdown',
        content: {
          kind: 'markdown',
          frontmatter: { kind: 'yaml', fields: ['name', 'description', 'args'] },
          bodyLayout: 'direct',
        },
      }),
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'codestudio')).toEqual(
    expect.objectContaining({
      name: 'Code Studio',
      successLabel: 'Code Studio',
      skillsDir: '.codestudio',
      requiresIdeRestart: true,
      requiresIdeRestartSince: '1.14',
      capability: 'adapter-backed',
      command: expect.objectContaining({
        pathTemplate: '.codestudio/prompts/opsx-{workflow}.prompt.md',
      }),
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'dsh')).toEqual(
    expect.objectContaining({
      name: 'DeepSeek Harness',
      skillsDir: '.dsh',
      capability: 'none',
      command: null,
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'easycode')).toEqual(
    expect.objectContaining({
      skillsDir: '.easycode',
      capability: 'adapter-backed',
      command: expect.objectContaining({
        pathTemplate: '.easycode/commands/opsx/{workflow}.toml',
        format: 'toml',
        invocation: { style: 'namespaced', prefix: '/' },
      }),
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'gigacode')).toEqual(
    expect.objectContaining({
      skillsDir: '.gigacode',
      capability: 'adapter-backed',
      command: expect.objectContaining({
        pathTemplate: '.gigacode/commands/opsx-{workflow}.md',
      }),
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'grok')).toEqual(
    expect.objectContaining({
      name: 'Grok Build',
      skillsDir: '.grok',
      capability: 'none',
      command: null,
      minCliSeries: '1.14',
    })
  )
  // GSD shares the `.agents` root and references skills in natural language (like
  // rovodev): skills-invocable, no command files, detection keyed to `.gsd`.
  expect(registryEntry(registry, 'gsd')).toEqual(
    expect.objectContaining({
      name: 'GSD',
      skillsDir: '.agents',
      detectionPaths: ['.gsd'],
      capability: 'skills-invocable',
      command: null,
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'veai')).toEqual(
    expect.objectContaining({
      name: 'Veai',
      skillsDir: '.veai',
      capability: 'none',
      command: null,
      minCliSeries: '1.14',
    })
  )
  // Upstream classifies warp beside codex as skills-invocable; detection keys off
  // `.warp` and the WARP.md marker file.
  expect(registryEntry(registry, 'warp')).toEqual(
    expect.objectContaining({
      name: 'Warp',
      skillsDir: '.warp',
      detectionPaths: ['.warp', 'WARP.md'],
      capability: 'skills-invocable',
      command: null,
      minCliSeries: '1.14',
    })
  )
  expect(registryEntry(registry, 'warp')?.requiresIdeRestart).toBeUndefined()
  // None of the ten 1.14 tools owns cleanup, migration, or legacy-root evidence.
  for (const carriedTool of [
    'amp',
    'atomcode',
    'codestudio',
    'dsh',
    'easycode',
    'gigacode',
    'grok',
    'gsd',
    'veai',
    'warp',
  ]) {
    expect(registryEntry(registry, carriedTool)?.cleanup).toBeUndefined()
    expect(registryEntry(registry, carriedTool)?.migrations).toBeUndefined()
    expect(registryEntry(registry, carriedTool)?.legacySkillsDirs).toBeUndefined()
  }
}

/** Assert the admitted per-series inventory against the selection boundary itself. */
function assertAdmittedSeriesInventories(): void {
  const admitted = selectAgentDeliveryRegistry('2.5.0')

  // The admitted line ships the complete official tool set: the hand-declared rows carry every
  // earlier physical fact, and the generated catalog rows join without any series gate.
  expect(admitted.map((tool) => tool.value)).toEqual(AI_TOOLS.map((tool) => tool.value))
  expect(admitted).toHaveLength(ADMITTED_ENTRY_COUNT)
  expect(admitted.filter((tool) => tool.command)).toHaveLength(COMMAND_ARTIFACT_ENTRY_COUNT)
  expect(admitted.some((tool) => tool.value === 'codeassistant')).toBe(true)
  expect(admitted.filter((tool) => CATALOG_TOOL_VALUES.has(tool.value)).length).toBe(
    CATALOG_ENTRY_COUNT
  )

  // Amazon Q Developer is retired, so it is never an admitted row nor a projected state.
  expect(admitted.some((tool) => tool.value === 'amazon-q')).toBe(false)
  expect(findRetiredAgentTool('amazon-q')).toEqual({
    value: 'amazon-q',
    name: 'Amazon Q Developer',
    folder: '.amazonq',
    reason: 'it cannot load skills, and AWS is retiring it in favor of Kiro',
    successor: 'kiro',
  })
  // The successor is an admitted tool, which is what makes the retirement redirect meaningful.
  expect(admitted.some((tool) => tool.value === 'kiro')).toBe(true)

  // Antigravity's current roots sit at the shared `.agents` root with `.agent` as legacy +
  // after-generation migration evidence.
  expect(registryEntry(admitted, 'antigravity')).toEqual(
    expect.objectContaining({
      skillsDir: '.agents',
      legacySkillsDirs: ['.agent'],
      detectionPaths: ['.agent', '.agents/workflows'],
      command: expect.objectContaining({
        pathTemplate: '.agents/workflows/opsx-{workflow}.md',
      }),
      migrations: [...ANTIGRAVITY_111_MIGRATION],
    })
  )

  // IDE restart facts are declared on the admitted line exactly where upstream does, and never
  // on the skills-only zed / shared / codex targets, codeassistant, or the carried 1.14
  // entries that declare no restart (only codestudio does).
  expect(admitted.filter((tool) => tool.requiresIdeRestart).map((tool) => tool.value)).toEqual([
    ...EXPECTED_RESTART_TOOLS,
  ])
  expect(registryEntry(admitted, 'zed')?.requiresIdeRestart).toBeUndefined()
  expect(registryEntry(admitted, 'codeassistant')?.requiresIdeRestart).toBeUndefined()
  for (const noRestartTool of [
    'amp',
    'dsh',
    'easycode',
    'gigacode',
    'grok',
    'gsd',
    'veai',
    'warp',
    'atomcode',
  ]) {
    expect(registryEntry(admitted, noRestartTool)?.requiresIdeRestart).toBeUndefined()
  }
  for (const candidate of SHARED_AGENTS_SKILLS_OWNER_CANDIDATES) {
    expect(registryEntry(admitted, candidate)?.skillsDir).toBe('.agents')
  }

  // Selected snapshots are plain per-series inventories: the override mechanism stays internal.
  expect(admitted.every((tool) => tool.perSeriesOverrides === undefined)).toBe(true)

  // Retired below-range lines select no inventory at all: no 1.x window is admitted by this
  // release line, so they must not project a stale snapshot.
  expect(selectAgentDeliveryRegistry('1.17.0')).toEqual([])
  expect(selectAgentDeliveryRegistry('1.16.1')).toEqual([])
  expect(selectAgentDeliveryRegistry('1.14.3')).toEqual([])
  expect(selectAgentDeliveryRegistry('1.13.2')).toEqual([])
  expect(selectAgentDeliveryRegistry('1.12.5')).toEqual([])
  expect(selectAgentDeliveryRegistry('1.11.3')).toEqual([])
  expect(selectAgentDeliveryRegistry('1.10.7')).toEqual([])
  expect(selectAgentDeliveryRegistry('2.0.0')).toEqual([])
  expect(selectAgentDeliveryRegistry('2.2.0')).toEqual([])
  expect(selectAgentDeliveryRegistry('2.3.0')).toEqual([])
  expect(selectAgentDeliveryRegistry('2.4.0')).toEqual([])
  expect(selectAgentDeliveryRegistry('2.6.0')).toEqual([])
}

function cloneRegistry(): ToolConfig[] {
  return structuredClone(AI_TOOLS)
}

function contentSignature(tool: ToolConfig): string | null {
  const content = tool.command?.content
  if (!content) return null
  if (content.kind === 'toml') return `toml:${content.fields.join(',')}`
  const frontmatter =
    content.frontmatter.kind === 'yaml' ? `yaml:${content.frontmatter.fields.join(',')}` : 'none'
  return `${frontmatter}|${content.bodyLayout}`
}

/** Officially declared IDE/editor restart facts on the admitted line. */
const EXPECTED_RESTART_TOOLS = [
  'antigravity',
  'cline',
  'devin',
  'codestudio',
  'continue',
  'costrict',
  'cursor',
  'github-copilot',
  'junie',
  'kilocode',
  'kiro',
  'lingma',
  'qoder',
  'roocode',
  'trae',
] as const

describe('OpenSpec 2.5 Agent delivery registry (pinned base)', () => {
  it('pins the 87-entry admitted inventory, its command split, and every command format', () => {
    assertPinnedRegistry(AI_TOOLS)
  })

  it('does not expose retired Windsurf as a current registry entry', () => {
    expect(registryEntry(AI_TOOLS, 'windsurf')).toBeUndefined()
  })

  it('declares IDE restart requirements exactly where the official registry does', () => {
    const restartTools = AI_TOOLS.filter((tool) => tool.requiresIdeRestart).map(
      (tool) => tool.value
    )
    expect(restartTools).toEqual([...EXPECTED_RESTART_TOOLS])
  })

  it('preserves every adapter content format instead of inferring it from file extension', () => {
    expect(
      Object.fromEntries(
        AI_TOOLS.filter((tool) => tool.command).map((tool) => [tool.value, contentSignature(tool)])
      )
    ).toEqual({
      antigravity: 'yaml:description|direct',
      atomcode: 'yaml:name,description,args|direct',
      auggie: 'yaml:description,argument-hint|direct',
      bob: 'yaml:description,argument-hint|direct',
      claude: 'yaml:name,description,allowed-tools,category,tags|direct',
      cline: 'none|headings',
      'command-code': 'none|direct',
      devin: 'yaml:name,description,category,tags|direct',
      codebuddy: 'yaml:name,description,argument-hint|direct',
      codestudio: 'yaml:description|direct',
      continue: 'yaml:name,description,invokable|direct',
      costrict: 'yaml:description,argument-hint|direct',
      crush: 'yaml:name,description,category,tags|direct',
      cursor: 'yaml:name,id,category,description|direct',
      easycode: 'toml:description,prompt',
      factory: 'yaml:description,argument-hint|direct',
      gemini: 'toml:description,prompt',
      gigacode: 'yaml:description|direct',
      'github-copilot': 'yaml:description|direct',
      iflow: 'yaml:name,id,category,description|direct',
      junie: 'yaml:description|direct',
      kilocode: 'none|direct',
      kiro: 'yaml:description|direct',
      lingma: 'yaml:name,description,category,tags|direct',
      'oh-my-pi': 'yaml:description|direct',
      opencode: 'yaml:description|direct',
      pi: 'yaml:description|direct',
      codeassistant: 'yaml:description|direct',
      qoder: 'yaml:name,description,category,tags|direct',
      qwen: 'yaml:description|direct',
      roocode: 'none|headings',
      trae: 'yaml:name,description|direct',
      zcode: 'yaml:name,description,category,tags|direct',
    })
  })
})

describe('retired Agent tools', () => {
  it('keeps Amazon Q Developer as retired evidence with a Kiro successor, never an admitted row', () => {
    expect(RETIRED_AGENT_TOOLS.map((tool) => tool.value)).toEqual(['amazon-q'])
    expect(registryEntry(AI_TOOLS, 'amazon-q')).toBeUndefined()
    expect(findRetiredAgentTool('amazon-q')).toEqual(
      expect.objectContaining({
        value: 'amazon-q',
        name: 'Amazon Q Developer',
        folder: '.amazonq',
        successor: 'kiro',
      })
    )
    // A current tool id is not retired evidence.
    expect(findRetiredAgentTool('kiro')).toBeUndefined()
    expect(findRetiredAgentTool('claude')).toBeUndefined()
    // Retired evidence never carries a delivery surface: no command artifact, no registry row.
    expect(RETIRED_AGENT_TOOLS.some((tool) => 'command' in tool)).toBe(false)
  })
})

describe('per-series inventory selection (2.5 single-series window)', () => {
  it('selects the 2.5 official inventory — 87 admitted entries with the carried 2.4 physical facts', () => {
    assertAdmittedSeriesInventories()
  })

  it('selects no inventory for non-admitted or unparseable versions', () => {
    // A page-level version bypass must not manufacture an admitted inventory: prereleases,
    // the next minor, retired 1.x lines, and unparseable output all select zero tools.
    for (const version of [
      '1.9.5',
      '1.9.0',
      '1.8.0',
      '1.10.7',
      '1.11.0',
      '1.12.0',
      '1.13.0',
      '1.13.2',
      '1.14.0',
      '1.14.3',
      '1.15.0',
      '1.15.2',
      '1.16.0',
      '1.16.1',
      '1.17.0',
      '1.17.2',
      '1.18.0',
      '2.0.0',
      '2.1.0',
      '2.2.0',
      '2.3.0',
      '2.3.1',
      '2.4.0',
      '2.4.2',
      '2.4.9',
      '2.4.0-rc.1',
      '2.4.0-beta.1',
      '2.5.0-rc.1',
      '2.6.0',
      '1.17.0-beta.1',
      'garbage',
      '',
    ]) {
      expect(selectAgentDeliveryRegistry(version)).toEqual([])
    }
    expect(selectAgentDeliveryRegistry(null)).toEqual([])
  })

  it.each([
    ['2.5.0', '2.5'],
    ['2.5.2', '2.5'],
    ['2.5.9', '2.5'],
  ])('parses stable %s as the %s Agent inventory line', (cliVersion, expectedSeries) => {
    expect(parseOpenSpecCliSeries(cliVersion)).toBe(expectedSeries)
  })

  it('keeps the retired 1.17 line typed as provenance history rather than an admitted line', () => {
    const provenance117: AgentProvenanceCliSeries = '1.17'
    expect(provenance117).toBe('1.17')
    expect(parseOpenSpecCliSeries('1.17.0')).toBeNull()
    expect(selectAgentDeliveryRegistry('1.17.0')).toEqual([])
    // The 2.3 and 2.4 windows OpenSpecUI 23/24 admitted join that history.
    const provenance23: AgentProvenanceCliSeries = '2.3'
    expect(provenance23).toBe('2.3')
    expect(parseOpenSpecCliSeries('2.3.0')).toBeNull()
    expect(selectAgentDeliveryRegistry('2.3.0')).toEqual([])
    const provenance24: AgentProvenanceCliSeries = '2.4'
    expect(provenance24).toBe('2.4')
    expect(parseOpenSpecCliSeries('2.4.0')).toBeNull()
    expect(selectAgentDeliveryRegistry('2.4.0')).toEqual([])
    // The admitted 2.5 line does select an inventory; that is what makes it admitted.
    expect(parseOpenSpecCliSeries('2.5.0')).toBe('2.5')
    expect(selectAgentDeliveryRegistry('2.5.0')).toHaveLength(ADMITTED_ENTRY_COUNT)
  })

  it.each([
    '1.7.0',
    '1.9.5',
    '1.8.0',
    '1.10.7',
    '1.11.3',
    '1.12.5',
    '1.13.0',
    '1.13.2',
    '1.14.0',
    '1.14.3',
    '1.15.0',
    '1.15.2',
    '1.16.0',
    '1.16.1',
    '1.17.0',
    '1.18.0',
    '2.0.0',
    '2.1.0',
    '2.2.0',
    '2.3.0',
    '2.4.0',
    '2.4.2',
    '2.6.0',
    '2.4.0-rc.1',
    '1.12.0-rc.1',
    '1.17.0-beta.1',
    'garbage',
    '',
    null,
  ])('rejects %s as an admitted Agent inventory line', (cliVersion) => {
    expect(parseOpenSpecCliSeries(cliVersion)).toBeNull()
  })

  it('carries the 2.5 installer catalog goose/zencoder shared-delivery facts', () => {
    // skills@1.11.0 (bundled by OpenSpec 2.5.0) makes goose and zencoder universal agents:
    // project delivery moves to the shared `.agents` tree, and both deliver globally through
    // the shared root. The catalog keeps goose's own declared global string as a catalog fact
    // while `deliversToSharedGlobal` decides the resolved scope.
    for (const value of ['goose', 'zencoder']) {
      const entry = registryEntry(selectAgentDeliveryRegistry('2.5.0'), value)
      expect(entry).toEqual(
        expect.objectContaining({
          value,
          skillsDir: '.agents',
          globalSkillsDir: null,
          detectionPaths: ['.agents/skills'],
          capability: 'none',
          command: null,
        })
      )
    }
    const catalogValues = new Set(INSTALLER_CATALOG_TOOLS.map((tool) => tool.value))
    expect(catalogValues.has('goose')).toBe(true)
    expect(catalogValues.has('zencoder')).toBe(true)
  })

  it('declares that the admitted 2.5 line generates no per-tool command files', () => {
    // 2.0 stopped emitting command files, but the CLI still ships `command-generation/` and
    // `getCommandContents`, so an import-based probe would keep succeeding. The series fact, not
    // a capability probe, is what keeps pre-2.0 leftovers from reading as current delivery.
    expect(openSpecCliSeriesGeneratesCommands('2.5')).toBe(false)
    expect(openSpecCliSeriesGeneratesCommands(null)).toBe(false)
  })

  it('declares the shared .agents skills-root owner candidate set', () => {
    expect(SHARED_AGENTS_SKILLS_ROOT).toBe('.agents')
    expect(SHARED_SKILLS_TARGET_MARKER).toBe('.openspec-target')
    // Upstream arbitration order: `.openspec-target` marker, then inferred owner from
    // generated invocation syntax, then `agents` when current skills exist, then the
    // `codex` fallback. The registry declares candidates only; arbitration is owned by
    // the official CLI and projected by the Server Agent delivery service.
    expect(SHARED_AGENTS_SKILLS_OWNER_CANDIDATES).toEqual(['codex', 'zed', 'agents', 'amp', 'gsd'])
    // Antigravity shares the root but is adapter-backed; its own `.agents/workflows` commands
    // root is unaffected by that exclusion.
    expect(SHARED_AGENTS_SKILLS_OWNER_CANDIDATES).not.toContain('antigravity')
    expect(registryEntry(selectAgentDeliveryRegistry('2.5.0'), 'antigravity')?.capability).toBe(
      'adapter-backed'
    )
    for (const candidate of SHARED_AGENTS_SKILLS_OWNER_CANDIDATES) {
      expect(registryEntry(AI_TOOLS, candidate)).toBeDefined()
    }
  })

  it('rejects removal of the zed entry from the admitted inventory', () => {
    const zedIndex = AI_TOOLS.findIndex((tool) => tool.value === 'zed')
    expect(zedIndex).toBeGreaterThan(-1)
    const [removed] = AI_TOOLS.splice(zedIndex, 1)
    try {
      expect(() => assertAdmittedSeriesInventories()).toThrow()
    } finally {
      AI_TOOLS.splice(zedIndex, 0, removed)
    }
  })

  it('rejects removal of the codeassistant entry from the admitted inventory', () => {
    const codeassistantIndex = AI_TOOLS.findIndex((tool) => tool.value === 'codeassistant')
    expect(codeassistantIndex).toBeGreaterThan(-1)
    const [removed] = AI_TOOLS.splice(codeassistantIndex, 1)
    try {
      expect(() => assertAdmittedSeriesInventories()).toThrow()
    } finally {
      AI_TOOLS.splice(codeassistantIndex, 0, removed)
    }
  })

  it('rejects stripping the Antigravity migration evidence from the 2.5 snapshot', () => {
    const antigravity = requireRegistryEntry(AI_TOOLS, 'antigravity')
    const migrations = antigravity.migrations
    antigravity.migrations = []
    try {
      expect(() => assertAdmittedSeriesInventories()).toThrow()
    } finally {
      antigravity.migrations = migrations
    }
  })
})

describe('registry mutation resistance', () => {
  it.each([
    [
      'hand-declared tool',
      (registry: ToolConfig[]) =>
        registry.splice(
          registry.findIndex((tool) => tool.value === 'codeartsagent'),
          1
        ),
    ],
    [
      'installer-catalog tool',
      (registry: ToolConfig[]) =>
        registry.splice(
          registry.findIndex((tool) => tool.value === 'adal'),
          1
        ),
    ],
    [
      'zed entry',
      (registry: ToolConfig[]) =>
        registry.splice(
          registry.findIndex((tool) => tool.value === 'zed'),
          1
        ),
    ],
    [
      'codeassistant entry',
      (registry: ToolConfig[]) =>
        registry.splice(
          registry.findIndex((tool) => tool.value === 'codeassistant'),
          1
        ),
    ],
    [
      'warp entry',
      (registry: ToolConfig[]) =>
        registry.splice(
          registry.findIndex((tool) => tool.value === 'warp'),
          1
        ),
    ],
    [
      'amp entry',
      (registry: ToolConfig[]) =>
        registry.splice(
          registry.findIndex((tool) => tool.value === 'amp'),
          1
        ),
    ],
    [
      'gsd entry',
      (registry: ToolConfig[]) =>
        registry.splice(
          registry.findIndex((tool) => tool.value === 'gsd'),
          1
        ),
    ],
    [
      'codestudio command mapping',
      (registry: ToolConfig[]) => {
        const codestudio = registryEntry(registry, 'codestudio')
        if (codestudio?.command)
          codestudio.command.pathTemplate = '.codestudio/commands/opsx-{workflow}.md'
      },
    ],
    [
      'easycode command format',
      (registry: ToolConfig[]) => {
        const easycode = registryEntry(registry, 'easycode')
        if (easycode?.command) easycode.command.format = 'markdown'
      },
    ],
    [
      'atomcode series gate',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'atomcode'), { minCliSeries: '1.13' }),
    ],
    [
      'warp detection paths',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'warp'), { detectionPaths: ['.warp'] }),
    ],
    [
      'gsd capability',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'gsd'), { capability: 'none' }),
    ],
    [
      'codestudio IDE restart requirement',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'codestudio'), { requiresIdeRestart: false }),
    ],
    [
      'capability',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'codex'), { capability: 'none' }),
    ],
    [
      'detection path',
      (registry: ToolConfig[]) => {
        const githubCopilot = requireRegistryEntry(registry, 'github-copilot')
        const detectionPaths = githubCopilot.detectionPaths
        if (!detectionPaths) throw new Error('GitHub Copilot detection paths fixture is missing.')
        githubCopilot.detectionPaths = detectionPaths.slice(1)
      },
    ],
    [
      'alias',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'devin'), { aliases: [] }),
    ],
    [
      'cleanup path',
      (registry: ToolConfig[]) => {
        const cleanup = registryEntry(registry, 'codex')?.cleanup
        if (cleanup?.kind === 'managed-global-prompts') {
          cleanup.managedFiles = Object.fromEntries(
            Object.entries(cleanup.managedFiles).filter(
              ([fileName]) => fileName !== 'opsx-explore.md'
            )
          )
        }
      },
    ],
    [
      'physical command mapping',
      (registry: ToolConfig[]) => {
        const qwen = registryEntry(registry, 'qwen')
        if (qwen?.command) qwen.command.pathTemplate = '.qwen/commands/opsx-{workflow}.toml'
      },
    ],
    [
      'codeassistant command mapping',
      (registry: ToolConfig[]) => {
        const codeassistant = registryEntry(registry, 'codeassistant')
        if (codeassistant?.command)
          codeassistant.command.pathTemplate = '.codeassistant/skills/opsx-{workflow}.md'
      },
    ],
    [
      'codeassistant series gate',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'codeassistant'), { minCliSeries: '1.11' }),
    ],
    [
      'legacy skills root',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'codex'), { legacySkillsDirs: [] }),
    ],
    [
      'per-series migration evidence',
      (registry: ToolConfig[]) => {
        requireRegistryEntry(registry, 'antigravity').migrations = []
      },
    ],
    [
      'shared-root legacy root',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'antigravity'), { legacySkillsDirs: [] }),
    ],
    [
      'zed detection paths',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'zed'), { detectionPaths: ['.zed'] }),
    ],
    [
      'global skills root',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'minimax-code'), { globalSkillsDir: null }),
    ],
    [
      'IDE restart requirement',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'cursor'), { requiresIdeRestart: false }),
    ],
    [
      'installer-catalog skills root',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'adal'), { skillsDir: '.adal-renamed' }),
    ],
    [
      'installer-catalog global skills root',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'aider-desk'), {
          globalSkillsDir: '.aider-desk-renamed',
        }),
    ],
    [
      'installer-catalog detection path',
      (registry: ToolConfig[]) =>
        Object.assign(requireRegistryEntry(registry, 'astrbot'), { detectionPaths: [] }),
    ],
    [
      'commandless catalog row',
      (registry: ToolConfig[]) => {
        const adal = requireRegistryEntry(registry, 'adal')
        Object.assign(adal, {
          capability: 'adapter-backed',
          command: {
            scope: 'project',
            format: 'markdown',
            content: { kind: 'markdown', frontmatter: { kind: 'none' }, bodyLayout: 'direct' },
            pathTemplate: '.adal/commands/opsx-{workflow}.md',
            invocation: { style: 'flat', prefix: '/' },
          },
        })
      },
    ],
  ] as const)('rejects a registry mutation that removes one %s', (_label, mutate) => {
    const registry = cloneRegistry()
    mutate(registry)
    expect(() => assertPinnedRegistry(registry)).toThrow()
  })

  it('keeps the exported registry and the legacy alias the same physical owner', () => {
    expect(AGENT_DELIVERY_REGISTRY).toBe(AI_TOOLS)
  })
})

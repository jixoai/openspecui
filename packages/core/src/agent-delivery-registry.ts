/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Preserve the complete pinned OpenSpec 2.5 Agent delivery registry in one typed physical owner.
 * 2. Co-locate capability, command artifact, invocation, alias, setup, cleanup, and migration metadata.
 * 3. Model current/legacy project roots, user-global skill roots, detection paths, and IDE restart facts.
 * 4. Keep the per-series override mechanism available for future widened windows while the
 *    admitted window is the single '2.5' line (every earlier physical fact carries forward).
 * 5. Declare the shared `.agents` skills-root owner candidate set and its arbitration order as
 *    metadata only; physical arbitration stays owned by the official CLI and the Server projection.
 * 6. Select the official inventory for the admitted CLI line ('2.5') only; retired minors
 *    ('1.10' through '2.4') stay typed as provenance history and select no inventory.
 * 7. Carry Kilo Code's 1.13.2 command-path rotation as a physical fact: `.kilo/command/` is the
 *    live delivery target, the former `.kilocode/workflows/opsx-{workflow}.md` path is legacy
 *    evidence, and cleanup covers exactly the old folder's two generations — never `.kilo/command/`.
 *
 * Original request (2026-08-01): adapt the complete OpenSpec 1.7 Agent delivery protocol for OpenSpecUI 7.
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-09-26): Slice 3 of the 1.13.2 patch rotation — mirror upstream
 *    kilocode adapter/legacy-cleanup facts (command path `.kilo/command/opsx-<id>.md`).
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 *    — Slice 3 rotates the series to '1.14' and lands the ten 1.14 entries (amp, atomcode,
 *    codestudio, dsh, easycode, gigacode, grok, gsd, veai, warp); the Kilo directory rotation
 *    already landed with the 1132 change and is not repeated here.
 * Original request (2026-11-11): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — the v17 admission line rotates the series to '1.17' (AI_TOOLS and the command-generation
 *   adapters are byte-identical to 1.16; every physical fact carries forward and '1.16' joins the
 *   provenance union).
 * Original request (2026-10-25): "开工" — Slice 2 rotates the registry series to '1.15':
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — Slice 3 rotates the registry series to '1.16' (upstream AI_TOOLS is byte-identical, so
 *   every 1.15 physical fact carries forward and '1.15' joins the provenance union):
 * no new tools upstream in 1.15.0, a pure series rotation with every physical fact
 * (ten 1.14 entries, Kilo command-path rotation, all provenance) carried forward.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): rotate the registry series to '2.5' with '2.4' joining the
 *   provenance union. Upstream adds no tools across the line; the only physical shift is the
 *   `skills@1.11.0` installer catalog, where goose and zencoder become universal shared-delivery
 *   facts carried in the regenerated installer table.
 */
import { INSTALLER_CATALOG_TOOLS } from './installer-catalog-tools.js'
import { parseOpenSpecCliVersion } from './openspec-compat.js'

export type AgentCommandSurfaceCapability = 'adapter-backed' | 'skills-invocable' | 'none'
export type AgentCommandFormat = 'markdown' | 'toml'
export type AgentCommandInvocationStyle = 'flat' | 'namespaced'

export type AgentCommandContentFormat =
  | {
      kind: 'markdown'
      frontmatter: { kind: 'yaml'; fields: readonly string[] } | { kind: 'none' }
      bodyLayout: 'direct' | 'headings'
    }
  | {
      kind: 'toml'
      fields: readonly ['description', 'prompt']
    }

export interface AgentCommandArtifact {
  scope: 'project'
  format: AgentCommandFormat
  content: AgentCommandContentFormat
  pathTemplate: string
  legacyPathTemplates?: readonly string[]
  invocation: {
    style: AgentCommandInvocationStyle
    prefix: '@' | '/'
  }
}

export interface AgentProjectCleanup {
  kind: 'project-patterns'
  patterns: readonly string[]
}

export interface AgentManagedGlobalPromptCleanup {
  kind: 'managed-global-prompts'
  projectPatterns: readonly string[]
  managedFiles: Readonly<Record<string, readonly string[]>>
  replacementLabel: string
}

export type AgentDeliveryCleanup = AgentProjectCleanup | AgentManagedGlobalPromptCleanup

export interface AgentDeliveryMigration {
  from: string
  to: string
  needsConsent: boolean
  /**
   * When the official CLI relocates the legacy root relative to replacement
   * generation. `before-generation` moves first (kimi, devin); `after-generation`
   * writes the replacement first and then retires the legacy copy (codex,
   * antigravity) so a divergent legacy file is kept and reported, never clobbered.
   */
  timing?: 'before-generation' | 'after-generation'
}

export interface AIToolOption {
  name: string
  value: string
  available: boolean
  successLabel?: string
  /** Current project-local skills root; null when delivery targets the user-global root only. */
  skillsDir: string | null
  /** Former project roots read for detection and migrated after replacement. */
  legacySkillsDirs?: readonly string[]
  /** User-global skills root resolved against the home directory (e.g. `.minimax`). */
  globalSkillsDir?: string | null
  detectionPaths?: readonly string[]
  setupNote?: string
  /** True when the tool loads generated files through an IDE/editor process that must restart. */
  requiresIdeRestart?: boolean
  /** First official CLI line declaring `requiresIdeRestart`; earlier lines carry no restart fact. */
  requiresIdeRestartSince?: AgentProvenanceCliSeries
  /** First official CLI line shipping this tool; earlier lines never list it. */
  minCliSeries?: AgentProvenanceCliSeries
  capability: AgentCommandSurfaceCapability
  command: AgentCommandArtifact | null
  aliases?: readonly string[]
  cleanup?: AgentDeliveryCleanup
  migrations?: readonly AgentDeliveryMigration[]
  /**
   * Older-admitted-line divergences keyed by series. Internal to this registry
   * owner: `selectAgentDeliveryRegistry` applies the matching override and strips
   * the field, so a selected inventory is always a plain per-series snapshot.
   */
  perSeriesOverrides?: Readonly<Partial<Record<AgentCliSeries, AgentDeliverySeriesOverride>>>
}

/** Official OpenSpec CLI lines with distinct Agent inventories admitted by this release line. */
export type AgentCliSeries = '2.5'

/**
 * Historical provenance lines for registry facts that predate or retire out of the
 * admitted window (`minCliSeries`, `requiresIdeRestartSince`, and on-disk
 * `generatedBy` stamps typed at their consumers). Selection math treats them as
 * ordered history: a provenance line below the admitted line never gates a 2.5
 * inventory, and retired admitted lines ('1.10' through '2.4') select no
 * inventory at all.
 */
export type AgentProvenanceCliSeries =
  | '1.9'
  | '1.10'
  | '1.11'
  | '1.12'
  | '1.13'
  | '1.14'
  | '1.15'
  | '1.16'
  | '1.17'
  | '2.3'
  | '2.4'
  | AgentCliSeries

/**
 * Per-series divergence applied when one admitted CLI line pins a different physical
 * reality than the newest line. The base registry always mirrors the newest admitted
 * line (2.5); an override replaces the listed fields for an older admitted line
 * when a future release widens the window again. A field explicitly set to
 * `undefined` clears the newest-line value.
 */
export interface AgentDeliverySeriesOverride {
  skillsDir?: string
  legacySkillsDirs?: readonly string[] | undefined
  detectionPaths?: readonly string[] | undefined
  command?: AgentCommandArtifact | null
  cleanup?: AgentDeliveryCleanup | undefined
  migrations?: readonly AgentDeliveryMigration[] | undefined
}

function agentCliSeriesOrder(series: AgentProvenanceCliSeries): number {
  switch (series) {
    case '1.9':
      return 9
    case '1.10':
      return 10
    case '1.11':
      return 11
    case '1.12':
      return 12
    case '1.13':
      return 13
    case '1.14':
      return 14
    case '1.15':
      return 15
    case '1.16':
      return 16
    case '1.17':
      return 17
    case '2.3':
      return 23
    case '2.4':
      return 24
    case '2.5':
      return 25
  }
}

/** Physical project root shared by Codex, Zed Agent, and the vendor-neutral skills target. */
export const SHARED_AGENTS_SKILLS_ROOT = '.agents'

/** Marker file the official CLI writes inside `<root>/skills/` to pin one shared-root writer. */
export const SHARED_SKILLS_TARGET_MARKER = '.openspec-target'

/**
 * Candidate owners that may render the shared `.agents` skills root, in pinned upstream
 * registry order (`codex`, `zed`, `agents` on the admitted line).
 *
 * Arbitration is owned by the official CLI and projected by the Server Agent delivery
 * service — never by this registry — and follows: the `.openspec-target` marker, then
 * the owner inferred from generated invocation syntax, then `agents` when current skills
 * already exist, then the `codex` fallback. Antigravity joined the shared root in
 * 1.11 (carried forward on 1.12/1.13/1.14/1.15) but is adapter-backed and is excluded from
 * skills-writer candidacy; its own `.agents/workflows` commands root is unaffected
 * by that exclusion. OpenSpec 1.14 adds two more shared-root readers: `amp`
 * (detection `.amp` / `.agents/skills`) and `gsd` (detection `.gsd`) both deliver
 * skills into `.agents` — the shared root now hosts codex, antigravity, amp, gsd,
 * zed, the vendor-neutral target, and since OpenSpec 1.14 the amp and gsd skills writers,
 * while upstream arbitration stays marker- and inference-driven across that whole group
 * (antigravity stays commands-only at the shared root and never joins the pool).
 */
export const SHARED_AGENTS_SKILLS_OWNER_CANDIDATES: readonly [
  'codex',
  'zed',
  'agents',
  'amp',
  'gsd',
] = ['codex', 'zed', 'agents', 'amp', 'gsd']

/**
 * Select the official Agent delivery inventory for one CLI version string.
 *
 * Only a stable, admitted version — stable 2.5.x on this single-series line —
 * selects an inventory. Unsupported forms (prereleases, >=2.6, below-range lines
 * including the retired 2.0-2.4 lines and the whole 1.x history) and
 * unparseable output select none: a page-level version bypass must not manufacture
 * an admitted inventory for a CLI the release line refuses to admit. The returned
 * snapshot carries the 2.5 physical reality — upstream added no tools across the 2.5
 * line, a pure series rotation: the 2.4 inventory (87 admitted entries, global skills, no command
 * files, goose/zencoder universal shared delivery from the 1.11 installer catalog) and every
 * earlier root fact carry forward.
 */
/**
 * Whether an admitted CLI series writes per-tool command files at all.
 *
 * OpenSpec 2.0 stopped generating them, but the CLI still ships `command-generation/` and
 * `getCommandContents`, so an import-based probe keeps succeeding and would report a project's
 * leftover pre-2.0 files as current delivery. This is therefore a series fact, not a capability
 * probe: neither the retired 2.3 line nor the admitted 2.5 line generates command files for any tool.
 */
export function openSpecCliSeriesGeneratesCommands(series: AgentCliSeries | null): boolean {
  if (series === null) return false
  return false
}

export function selectAgentDeliveryRegistry(cliVersion: string | null): ToolConfig[] {
  const series = parseOpenSpecCliSeries(cliVersion)
  if (series === null) {
    return []
  }
  const running = agentCliSeriesOrder(series)
  return AGENT_DELIVERY_REGISTRY.filter((tool) => {
    if (tool.minCliSeries && agentCliSeriesOrder(tool.minCliSeries) > running) return false
    return true
  }).map((tool) => {
    const { perSeriesOverrides, ...selected } = tool
    if (
      selected.requiresIdeRestart !== undefined &&
      selected.requiresIdeRestartSince &&
      agentCliSeriesOrder(selected.requiresIdeRestartSince) > running
    ) {
      delete selected.requiresIdeRestart
    }
    const override = perSeriesOverrides?.[series]
    if (override) {
      Object.assign(selected, override)
    }
    return selected
  })
}

/**
 * Parse a CLI version string into an admitted Agent inventory line.
 *
 * Delegates to the single compat version parser so the same stdout that classifies a session
 * also selects its inventory — two parsers must never disagree at this boundary. Returns
 * '2.5' only for stable 2.5.x, and null for every non-admitted form: prereleases,
 * >=2.6, and every below-range line (the whole 1.x history through the retired 2.4
 * window), or unparseable output. Retired minors
 * stay typed as `AgentProvenanceCliSeries` history for registry facts and on-disk
 * stamps; they never select an inventory here.
 */
export function parseOpenSpecCliSeries(cliVersion: string | null): AgentCliSeries | null {
  const version = parseOpenSpecCliVersion(cliVersion ?? undefined)
  if (!version || version.prerelease !== null) return null
  if (version.major === 2 && version.minor === 5) return '2.5'
  return null
}

export interface ToolConfig extends AIToolOption {}

const CODEX_MANAGED_PROMPTS = {
  'opsx-propose.md': ['propose'],
  'opsx-explore.md': ['explore'],
  'opsx-new.md': ['new'],
  'opsx-continue.md': ['continue'],
  'opsx-apply.md': ['apply'],
  'opsx-update.md': ['update'],
  'opsx-ff.md': ['ff'],
  'opsx-sync.md': ['sync'],
  'opsx-archive.md': ['archive'],
  'opsx-bulk-archive.md': ['bulk-archive'],
  'opsx-verify.md': ['verify'],
  'opsx-onboard.md': ['onboard'],
} as const satisfies Readonly<Record<string, readonly string[]>>

function command(
  pathTemplate: string,
  content: AgentCommandContentFormat,
  options: {
    invocationPrefix?: '@' | '/'
    legacyPathTemplates?: readonly string[]
  } = {}
): AgentCommandArtifact {
  const fileName = pathTemplate.split('/').at(-1) ?? pathTemplate
  return {
    scope: 'project',
    format: content.kind,
    content,
    pathTemplate,
    legacyPathTemplates: options.legacyPathTemplates,
    invocation: {
      style: fileName.startsWith('opsx-') ? 'flat' : 'namespaced',
      prefix: options.invocationPrefix ?? '/',
    },
  }
}

const yamlMarkdown = (...fields: string[]): AgentCommandContentFormat => ({
  kind: 'markdown',
  frontmatter: { kind: 'yaml', fields },
  bodyLayout: 'direct',
})

const headingMarkdown: AgentCommandContentFormat = {
  kind: 'markdown',
  frontmatter: { kind: 'none' },
  bodyLayout: 'headings',
}

const plainMarkdown: AgentCommandContentFormat = {
  kind: 'markdown',
  frontmatter: { kind: 'none' },
  bodyLayout: 'direct',
}

const tomlCommand: AgentCommandContentFormat = {
  kind: 'toml',
  fields: ['description', 'prompt'],
}

const projectCleanup = (...patterns: string[]): AgentProjectCleanup => ({
  kind: 'project-patterns',
  patterns,
})

/**
 * Complete OpenSpec 2.5 Agent delivery registry in official order (the newest admitted
 * line). 2.5 adds no new Agent tools — a pure series rotation; the ten 1.14 entries
 * (amp, atomcode, codestudio, dsh, easycode, gigacode, grok, gsd, veai, warp), the 87-tool
 * 2.4 inventory, and every earlier physical fact (including Kilo's `.kilo/command/`
 * rotation) carry forward, with goose and zencoder becoming universal shared-delivery
 * facts in the regenerated installer catalog.
 */
export const AGENT_DELIVERY_REGISTRY: ToolConfig[] = [
  {
    // Amp enters with OpenSpec 1.14 and reads the shared `.agents` skills root (see
    // `SHARED_AGENTS_SKILLS_OWNER_CANDIDATES`): detection keys off `.amp` and
    // `.agents/skills` — like zed — rather than the bare shared root. It ships no
    // command adapter, carries no restart fact, and no legacy roots.
    name: 'Amp',
    value: 'amp',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'Amp',
    skillsDir: '.agents',
    detectionPaths: ['.amp', '.agents/skills'],
    capability: 'none',
    command: null,
  },
  {
    // OpenSpec 1.11 moved Antigravity workspace skills and workflows from `.agent`
    // to the shared `.agents` root, and 1.12/1.13/1.14 keep that physical reality. Detection
    // keys off `.agent` and `.agents/workflows` rather than the bare shared root;
    // the legacy root migrates only after the replacement is generated so divergent
    // files are kept and reported. Antigravity itself never writes the shared skills
    // tree (adapter-backed tools are excluded from skills-writer arbitration).
    // Cleanup stays scoped to pre-opsx filenames under the former `.agent` root:
    // upstream never lists the shared root because users may keep their own files
    // there. (The retired 1.10 line treated `.agent` as the current root; it left
    // the admitted window with OpenSpecUI 12 and selects no inventory, so the
    // per-series override mechanism stays free for a future widened window.)
    name: 'Antigravity',
    value: 'antigravity',
    available: true,
    successLabel: 'Antigravity',
    skillsDir: '.agents',
    legacySkillsDirs: ['.agent'],
    detectionPaths: ['.agent', '.agents/workflows'],
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command('.agents/workflows/opsx-{workflow}.md', yamlMarkdown('description')),
    cleanup: projectCleanup('.agent/workflows/openspec-*.md'),
    migrations: [
      { from: '.agent', to: '.agents', needsConsent: false, timing: 'after-generation' },
    ],
  },
  {
    // AtomCode enters with OpenSpec 1.14. Its adapter writes `.atomcode/commands/opsx-<id>.md`
    // with literal `name`/`description`/`args` frontmatter (args is `none` or `optional`;
    // AtomCode's parser reads these unquoted), and injects a `**Provided arguments**:
    // $ARGUMENTS` block only for workflows declaring an `**Input**` contract.
    name: 'AtomCode',
    value: 'atomcode',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'AtomCode',
    skillsDir: '.atomcode',
    capability: 'adapter-backed',
    command: command(
      '.atomcode/commands/opsx-{workflow}.md',
      yamlMarkdown('name', 'description', 'args')
    ),
  },
  {
    name: 'Auggie (Augment CLI)',
    value: 'auggie',
    available: true,
    successLabel: 'Auggie',
    skillsDir: '.augment',
    capability: 'adapter-backed',
    command: command(
      '.augment/commands/opsx-{workflow}.md',
      yamlMarkdown('description', 'argument-hint')
    ),
    cleanup: projectCleanup('.augment/commands/openspec-*.md'),
  },
  {
    // OpenSpec 1.14 rebranded Bob Shell to IBM Bob; id and physical roots stay `bob`/`.bob`.
    name: 'IBM Bob',
    value: 'bob',
    available: true,
    successLabel: 'IBM Bob',
    skillsDir: '.bob',
    capability: 'adapter-backed',
    command: command(
      '.bob/commands/opsx-{workflow}.md',
      yamlMarkdown('description', 'argument-hint')
    ),
  },
  {
    name: 'Claude Code',
    value: 'claude',
    available: true,
    successLabel: 'Claude Code',
    skillsDir: '.claude',
    capability: 'adapter-backed',
    command: command(
      '.claude/commands/opsx/{workflow}.md',
      yamlMarkdown('name', 'description', 'allowed-tools', 'category', 'tags')
    ),
    cleanup: projectCleanup('.claude/commands/openspec'),
  },
  {
    name: 'Cline',
    value: 'cline',
    available: true,
    successLabel: 'Cline',
    skillsDir: '.cline',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command('.clinerules/workflows/opsx-{workflow}.md', headingMarkdown),
    cleanup: projectCleanup('.clinerules/workflows/openspec-*.md'),
  },
  {
    name: 'Command Code',
    value: 'command-code',
    minCliSeries: '1.9',
    available: true,
    successLabel: 'Command Code',
    skillsDir: '.commandcode',
    capability: 'adapter-backed',
    // Command Code executes the trimmed markdown body and substitutes arguments
    // where the body carries an argument placeholder (see the upstream adapter).
    command: command('.commandcode/commands/opsx-{workflow}.md', plainMarkdown),
  },
  {
    name: 'CodeArts',
    value: 'codeartsagent',
    available: true,
    successLabel: 'CodeArts',
    skillsDir: '.codeartsdoer',
    capability: 'none',
    command: null,
  },
  {
    name: 'Codex',
    value: 'codex',
    available: true,
    successLabel: 'Codex',
    skillsDir: '.agents',
    legacySkillsDirs: ['.codex'],
    detectionPaths: ['.agents/skills', '.codex/skills'],
    capability: 'skills-invocable',
    command: null,
    cleanup: {
      kind: 'managed-global-prompts',
      projectPatterns: ['.codex/prompts/openspec-*.md'],
      managedFiles: CODEX_MANAGED_PROMPTS,
      replacementLabel: 'Codex skills',
    },
    migrations: [
      // Upstream migrates Codex after the replacement is generated so a divergent
      // legacy file is preserved, not overwritten.
      { from: '.codex', to: '.agents', needsConsent: false, timing: 'after-generation' },
    ],
  },
  {
    // DeepSeek Harness enters with OpenSpec 1.14: skills-only under the default `.dsh`
    // detection root, no command adapter, no restart fact.
    name: 'DeepSeek Harness',
    value: 'dsh',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'DeepSeek Harness',
    skillsDir: '.dsh',
    capability: 'none',
    command: null,
  },
  {
    name: 'Devin Desktop (formerly Windsurf)',
    value: 'devin',
    available: true,
    successLabel: 'Devin Desktop',
    skillsDir: '.devin',
    detectionPaths: ['.devin', '.windsurf'],
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command(
      '.devin/workflows/opsx-{workflow}.md',
      yamlMarkdown('name', 'description', 'category', 'tags')
    ),
    aliases: ['windsurf'],
    cleanup: projectCleanup('.windsurf/workflows/openspec-*.md'),
    migrations: [{ from: '.windsurf', to: '.devin', needsConsent: true }],
  },
  {
    name: 'ForgeCode',
    value: 'forgecode',
    available: true,
    successLabel: 'ForgeCode',
    skillsDir: '.forge',
    capability: 'none',
    command: null,
  },
  {
    name: 'CodeBuddy Code (CLI)',
    value: 'codebuddy',
    available: true,
    successLabel: 'CodeBuddy Code',
    skillsDir: '.codebuddy',
    capability: 'adapter-backed',
    command: command(
      '.codebuddy/commands/opsx/{workflow}.md',
      yamlMarkdown('name', 'description', 'argument-hint')
    ),
    cleanup: projectCleanup('.codebuddy/commands/openspec'),
  },
  {
    // Code Studio (Syncfusion) enters with OpenSpec 1.14 following its .prompt.md
    // specification: description-only YAML commands under `.codestudio/prompts/`,
    // loaded through an IDE/editor process that must restart.
    name: 'Code Studio',
    value: 'codestudio',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'Code Studio',
    skillsDir: '.codestudio',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.14',
    capability: 'adapter-backed',
    command: command('.codestudio/prompts/opsx-{workflow}.prompt.md', yamlMarkdown('description')),
  },
  {
    name: 'Continue',
    value: 'continue',
    available: true,
    successLabel: 'Continue (VS Code / JetBrains / Cli)',
    skillsDir: '.continue',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command(
      '.continue/prompts/opsx-{workflow}.prompt',
      yamlMarkdown('name', 'description', 'invokable')
    ),
    cleanup: projectCleanup('.continue/prompts/openspec-*.prompt'),
  },
  {
    name: 'CoStrict',
    value: 'costrict',
    available: true,
    successLabel: 'CoStrict',
    skillsDir: '.cospec',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command(
      '.cospec/openspec/commands/opsx-{workflow}.md',
      yamlMarkdown('description', 'argument-hint')
    ),
    cleanup: projectCleanup('.cospec/openspec/commands'),
  },
  {
    name: 'Crush',
    value: 'crush',
    available: true,
    successLabel: 'Crush',
    skillsDir: '.crush',
    capability: 'adapter-backed',
    command: command(
      '.crush/commands/opsx/{workflow}.md',
      yamlMarkdown('name', 'description', 'category', 'tags')
    ),
    cleanup: projectCleanup('.crush/commands/openspec'),
  },
  {
    name: 'Cursor',
    value: 'cursor',
    available: true,
    successLabel: 'Cursor',
    skillsDir: '.cursor',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command(
      '.cursor/commands/opsx-{workflow}.md',
      yamlMarkdown('name', 'id', 'category', 'description')
    ),
    cleanup: projectCleanup('.cursor/commands/openspec-*.md'),
  },
  {
    // EasyCode enters with OpenSpec 1.14 with the Gemini-shaped TOML command format
    // (description basic string + prompt multiline string) namespaced under
    // `.easycode/commands/opsx/<id>.toml`.
    name: 'EasyCode',
    value: 'easycode',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'EasyCode',
    skillsDir: '.easycode',
    capability: 'adapter-backed',
    command: command('.easycode/commands/opsx/{workflow}.toml', tomlCommand),
  },
  {
    name: 'Factory Droid',
    value: 'factory',
    available: true,
    successLabel: 'Factory Droid',
    skillsDir: '.factory',
    capability: 'adapter-backed',
    command: command(
      '.factory/commands/opsx-{workflow}.md',
      yamlMarkdown('description', 'argument-hint')
    ),
    cleanup: projectCleanup('.factory/commands/openspec-*.md'),
  },
  {
    name: 'Gemini CLI',
    value: 'gemini',
    available: true,
    successLabel: 'Gemini CLI',
    skillsDir: '.gemini',
    capability: 'adapter-backed',
    command: command('.gemini/commands/opsx/{workflow}.toml', tomlCommand),
    cleanup: projectCleanup('.gemini/commands/openspec'),
  },
  {
    // GigaCode enters with OpenSpec 1.14: description-frontmatter markdown commands
    // under `.gigacode/commands/opsx-<id>.md`.
    name: 'GigaCode',
    value: 'gigacode',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'GigaCode',
    skillsDir: '.gigacode',
    capability: 'adapter-backed',
    command: command('.gigacode/commands/opsx-{workflow}.md', yamlMarkdown('description')),
  },
  {
    name: 'GitHub Copilot',
    value: 'github-copilot',
    available: true,
    successLabel: 'GitHub Copilot',
    skillsDir: '.github',
    detectionPaths: [
      '.github/copilot-instructions.md',
      '.github/instructions',
      '.github/workflows/copilot-setup-steps.yml',
      '.github/prompts',
      '.github/agents',
      '.github/skills',
      '.github/.mcp.json',
    ],
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command('.github/prompts/opsx-{workflow}.prompt.md', yamlMarkdown('description')),
    cleanup: projectCleanup('.github/prompts/openspec-*.prompt.md'),
  },
  {
    // Grok Build enters with OpenSpec 1.14: skills-only under the default `.grok`
    // detection root, no command adapter, no restart fact.
    name: 'Grok Build',
    value: 'grok',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'Grok Build',
    skillsDir: '.grok',
    capability: 'none',
    command: null,
  },
  {
    // GSD enters with OpenSpec 1.14 and shares the `.agents` skills root (like Amp):
    // detection keys off its own `.gsd` marker. It references skills in natural
    // language (upstream `NATURAL_LANGUAGE_SKILL_TOOLS`, like rovodev) and ships no
    // command files.
    name: 'GSD',
    value: 'gsd',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'GSD',
    skillsDir: '.agents',
    detectionPaths: ['.gsd'],
    capability: 'skills-invocable',
    command: null,
  },
  {
    name: 'Hermes Agent',
    value: 'hermes',
    available: true,
    successLabel: 'Hermes Agent',
    skillsDir: '.hermes',
    detectionPaths: ['.hermes', 'HERMES.md', '.hermes.md'],
    setupNote:
      "Hermes only loads skills from ~/.hermes/skills by default. Add this project's .hermes/skills directory to skills.external_dirs in ~/.hermes/config.yaml so Hermes picks up the generated OpenSpec skills.",
    capability: 'none',
    command: null,
  },
  {
    name: 'iFlow',
    value: 'iflow',
    available: true,
    successLabel: 'iFlow',
    skillsDir: '.iflow',
    capability: 'adapter-backed',
    command: command(
      '.iflow/commands/opsx-{workflow}.md',
      yamlMarkdown('name', 'id', 'category', 'description')
    ),
    cleanup: projectCleanup('.iflow/commands/openspec-*.md'),
  },
  {
    name: 'Junie',
    value: 'junie',
    available: true,
    successLabel: 'Junie',
    skillsDir: '.junie',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command('.junie/commands/opsx-{workflow}.md', yamlMarkdown('description')),
    cleanup: projectCleanup('.junie/commands/opsx-*.md', '.junie/commands/openspec-*.md'),
  },
  {
    name: 'Kilo Code',
    value: 'kilocode',
    available: true,
    successLabel: 'Kilo Code',
    skillsDir: '.kilocode',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    // 1.13.2 rotated Kilo's command delivery from `.kilocode/workflows/` to `.kilo/command/`;
    // the old folder stays legacy evidence and cleanup owns both of its generations only —
    // the live `.kilo/command/` folder is never cleanup-owned.
    command: command('.kilo/command/opsx-{workflow}.md', plainMarkdown, {
      legacyPathTemplates: ['.kilocode/workflows/opsx-{workflow}.md'],
    }),
    cleanup: projectCleanup('.kilocode/workflows/opsx-*.md', '.kilocode/workflows/openspec-*.md'),
  },
  {
    name: 'Kimi Code',
    value: 'kimi',
    available: true,
    successLabel: 'Kimi Code',
    skillsDir: '.kimi-code',
    detectionPaths: ['.kimi-code', '.kimi'],
    capability: 'none',
    command: null,
    migrations: [{ from: '.kimi', to: '.kimi-code', needsConsent: false }],
  },
  {
    name: 'Kiro',
    value: 'kiro',
    available: true,
    successLabel: 'Kiro',
    skillsDir: '.kiro',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command('.kiro/prompts/opsx-{workflow}.prompt.md', yamlMarkdown('description')),
    cleanup: projectCleanup('.kiro/prompts/openspec-*.prompt.md'),
  },
  {
    name: 'Lingma',
    value: 'lingma',
    available: true,
    successLabel: 'Lingma',
    skillsDir: '.lingma',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command(
      '.lingma/commands/opsx/{workflow}.md',
      yamlMarkdown('name', 'description', 'category', 'tags')
    ),
    cleanup: projectCleanup('.lingma/commands/openspec'),
  },
  {
    name: 'MiniMax Code',
    value: 'minimax-code',
    available: true,
    successLabel: 'MiniMax Code',
    skillsDir: null,
    globalSkillsDir: '.minimax',
    capability: 'skills-invocable',
    command: null,
  },
  {
    name: 'Mistral Vibe',
    value: 'vibe',
    available: true,
    successLabel: 'Mistral Vibe',
    skillsDir: '.vibe',
    capability: 'none',
    command: null,
  },
  {
    name: 'Oh My Pi',
    value: 'oh-my-pi',
    available: true,
    successLabel: 'Oh My Pi',
    skillsDir: '.omp',
    capability: 'adapter-backed',
    command: command('.omp/commands/opsx-{workflow}.md', yamlMarkdown('description')),
  },
  {
    name: 'OpenCode',
    value: 'opencode',
    available: true,
    successLabel: 'OpenCode',
    skillsDir: '.opencode',
    capability: 'adapter-backed',
    command: command('.opencode/commands/opsx-{workflow}.md', yamlMarkdown('description'), {
      legacyPathTemplates: ['.opencode/command/opsx-{workflow}.md'],
    }),
    cleanup: projectCleanup('.opencode/command/opsx-*.md', '.opencode/command/openspec-*.md'),
  },
  {
    name: 'Pi',
    value: 'pi',
    available: true,
    successLabel: 'Pi',
    skillsDir: '.pi',
    capability: 'adapter-backed',
    command: command('.pi/prompts/opsx-{workflow}.md', yamlMarkdown('description')),
  },
  {
    // SourceCraft Code Assistant enters with OpenSpec 1.12. Skills live under
    // `.codeassistant/skills/` and are referenced in natural language (upstream
    // `NATURAL_LANGUAGE_SKILL_TOOLS`, like Rovo Dev) — unlike rovodev it also
    // ships command files at `.codeassistant/commands/opsx-<id>.md` with YAML
    // frontmatter carrying only `description`. Default `.codeassistant`
    // detection root, no IDE restart fact, no legacy roots, no migrations.
    name: 'SourceCraft Code Assistant',
    value: 'codeassistant',
    minCliSeries: '1.12',
    available: true,
    successLabel: 'SourceCraft Code Assistant',
    skillsDir: '.codeassistant',
    capability: 'adapter-backed',
    command: command('.codeassistant/commands/opsx-{workflow}.md', yamlMarkdown('description')),
  },
  {
    name: 'Qoder',
    value: 'qoder',
    available: true,
    successLabel: 'Qoder',
    skillsDir: '.qoder',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command(
      '.qoder/commands/opsx/{workflow}.md',
      yamlMarkdown('name', 'description', 'category', 'tags')
    ),
    cleanup: projectCleanup('.qoder/commands/openspec'),
  },
  {
    name: 'Qwen Code',
    value: 'qwen',
    available: true,
    successLabel: 'Qwen Code',
    skillsDir: '.qwen',
    capability: 'adapter-backed',
    command: command('.qwen/commands/opsx-{workflow}.md', yamlMarkdown('description')),
    cleanup: projectCleanup('.qwen/commands/opsx-*.toml', '.qwen/commands/openspec-*.toml'),
  },
  {
    name: 'Rovo Dev CLI',
    value: 'rovodev',
    available: true,
    successLabel: 'Rovo Dev CLI',
    skillsDir: '.rovodev',
    detectionPaths: ['.rovodev/skills', '.rovodev'],
    capability: 'skills-invocable',
    command: null,
  },
  {
    name: 'Zoo Code',
    value: 'roocode',
    available: true,
    successLabel: 'Zoo Code',
    skillsDir: '.roo',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command('.roo/commands/opsx-{workflow}.md', headingMarkdown),
    cleanup: projectCleanup('.roo/commands/openspec-*.md'),
  },
  {
    name: 'Trae',
    value: 'trae',
    available: true,
    successLabel: 'Trae',
    skillsDir: '.trae',
    requiresIdeRestart: true,
    requiresIdeRestartSince: '1.9',
    capability: 'adapter-backed',
    command: command('.trae/commands/opsx-{workflow}.md', yamlMarkdown('name', 'description')),
  },
  {
    // Veai enters with OpenSpec 1.14: skills-only under the default `.veai` detection
    // root, no command adapter, no restart fact.
    name: 'Veai',
    value: 'veai',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'Veai',
    skillsDir: '.veai',
    capability: 'none',
    command: null,
  },
  {
    // Warp enters with OpenSpec 1.14: detection keys off `.warp` and `WARP.md`, and
    // upstream classifies warp beside codex as skills-invocable — skills are its
    // OpenSpec surface; it ships no command adapter and needs no IDE restart.
    name: 'Warp',
    value: 'warp',
    minCliSeries: '1.14',
    available: true,
    successLabel: 'Warp',
    skillsDir: '.warp',
    detectionPaths: ['.warp', 'WARP.md'],
    capability: 'skills-invocable',
    command: null,
  },
  {
    // Zed Agent reads the shared `.agents` skills root and ships from OpenSpec 1.10.
    // Detection keys off `.zed` and `.agents/skills`; it has no command adapter,
    // carries no IDE restart fact, and is a shared-root owner candidate.
    name: 'Zed Agent',
    value: 'zed',
    available: true,
    successLabel: 'Zed Agent',
    skillsDir: '.agents',
    detectionPaths: ['.zed', '.agents/skills'],
    minCliSeries: '1.10',
    capability: 'none',
    command: null,
  },
  {
    name: 'ZCode',
    value: 'zcode',
    available: true,
    successLabel: 'ZCode',
    skillsDir: '.zcode',
    capability: 'adapter-backed',
    command: command(
      '.zcode/commands/opsx/{workflow}.md',
      yamlMarkdown('name', 'description', 'category', 'tags')
    ),
  },
  {
    // Vendor-neutral target for assistants that read the shared `.agents` root.
    // Detection keys off `.agents/skills` rather than the bare root because
    // frameworks use `.agents/` for more than skills.
    name: 'Shared .agents skills',
    value: 'agents',
    available: true,
    successLabel: 'shared .agents skills',
    skillsDir: '.agents',
    detectionPaths: ['.agents/skills'],
    capability: 'skills-invocable',
    command: null,
  },
  // The installer-catalog half of the admitted inventory. OpenSpec 2.5 derives these from the
  // `skills` package, so they are generated (see scripts/capture-installer-catalog.mjs) rather than
  // hand-transcribed. They are skills-only targets: none carries a command artifact, because 2.0
  // stopped writing command files for every tool.
  ...INSTALLER_CATALOG_TOOLS.map((tool) => ({
    name: tool.name,
    value: tool.value,
    available: true,
    successLabel: tool.name,
    skillsDir: tool.skillsDir,
    globalSkillsDir: tool.globalSkillsDir,
    detectionPaths: tool.detectionPaths,
    capability: 'none' as const,
    command: null,
  })),
]

/**
 * Tools an earlier admitted line shipped and a later one retired. They are not offered by the
 * registry, are never counted as configured, and their leftover files are cleanup evidence.
 *
 * OpenSpec 2.0 retires Amazon Q Developer: it cannot load skills, and `kiro` is its successor.
 */
export interface RetiredAgentTool {
  value: string
  name: string
  /** Project folder an earlier release wrote for it, kept as cleanup evidence. */
  folder: string
  reason: string
  successor: string
}

export const RETIRED_AGENT_TOOLS: readonly RetiredAgentTool[] = [
  {
    value: 'amazon-q',
    name: 'Amazon Q Developer',
    folder: '.amazonq',
    reason: 'it cannot load skills, and AWS is retiring it in favor of Kiro',
    successor: 'kiro',
  },
]

/** Resolve a retired id to its retained evidence, or undefined for an admitted tool. */
export function findRetiredAgentTool(toolId: string): RetiredAgentTool | undefined {
  return RETIRED_AGENT_TOOLS.find((tool) => tool.value === toolId)
}

/** Backwards-compatible public name; the registry remains the single physical owner. */
export const AI_TOOLS = AGENT_DELIVERY_REGISTRY

/** Resolve retired ids to their current official registry entry id. */
export function resolveAgentToolId(toolId: string): string {
  const aliased = AGENT_DELIVERY_REGISTRY.find((tool) => tool.aliases?.includes(toolId))
  return aliased?.value ?? toolId
}

/** Resolve one command path template for an OPSX workflow. */
export function resolveAgentCommandPathTemplate(pathTemplate: string, workflow: string): string {
  return pathTemplate.replace('{workflow}', workflow)
}

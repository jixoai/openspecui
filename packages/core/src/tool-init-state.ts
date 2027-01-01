/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Project the unified OpenSpec 2.5 Agent registry into exact skill and command artifact state.
 * 2. Report partial, stale-version, cleanup-needed, migration-required, and unavailable states from physical evidence.
 * 3. Observe user-global skill roots (e.g. MiniMax Code) without ever cleaning or migrating them here.
 * 4. Preserve bounded reactive directory observation and fresh one-shot reads: settle every input
 *    root this projection depends on before reading, and never delete or release the registrations
 *    (a retained projection of the same project keeps its refreshers).
 * 5. Expose Codex managed-global-prompt observation without treating those prompts as current commands.
 * 6. Judge generated-by staleness series-aware: only the admitted line (stable 2.5.x) is
 *    current; below-admitted generators (the whole 1.x history, 2.0-2.4, and any other
 *    unadmitted line) and unparseable stamps are stale.
 *
 * Original request (2026-08-01): adapt the complete OpenSpec 1.7 Agent delivery protocol for OpenSpecUI 7.
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 * Original request (2026-10-25): "开工" — Slice 2 rotates the generator stamp to 1.15.0
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — Slice 3 rotates the generator stamp to 1.16.0
 * and the replacement label to the 1.15 line (no upstream tool changes).
 * Original request (2026-11-07): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — in-window patch rotation moves the generator stamp from 1.16.0 to 1.16.1
 * Original request (2026-11-11): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — the v17 admission line moves the generator stamp to 1.17.0
 * Original request (2026-11-04): "关于'已知缺口'和需要我决策的问题。请白话解释一下"
 *   — fix-reactive-fs-settlement S4: the one-shot inventory settles its input roots instead of
 *     deleting cache entries by substring prefix, so a retained projection stays observable.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to
 *   2.4.2; the generator staleness baseline rotates, no projection change.
 * 2027-01-01 (update-openspec-cli-25): generator staleness baseline rotates to 2.5.0 and the
 *   cleanup fallback label follows the 2.5 line; no projection change.
 */

import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import {
  isEquivalentAgentCommandContent,
  type AgentCommandContentCatalog,
} from './agent-command-content.js'
import {
  AI_TOOLS,
  parseOpenSpecCliSeries,
  resolveAgentCommandPathTemplate,
  type AgentManagedGlobalPromptCleanup,
  type AgentProjectCleanup,
  type ToolConfig,
} from './agent-delivery-registry.js'
import { INSTALLER_AGENT_FACTS } from './installer-catalog-tools.js'
import { parseOpenSpecCliVersion } from './openspec-compat.js'
import {
  OPSX_ALL_WORKFLOWS,
  OPSX_WORKFLOW_TO_SKILL_DIR as TOOL_WORKFLOW_TO_SKILL_DIR,
  type OpsxWorkflowId,
} from './opsx-workflows.js'
import { reactiveReadDir, reactiveReadFile, settlePaths } from './reactive-fs/index.js'

export { TOOL_WORKFLOW_TO_SKILL_DIR }
export type ToolWorkflowId = OpsxWorkflowId
export type ToolInitDelivery = 'both' | 'skills' | 'commands'
export type ToolInitStatus =
  | 'unavailable'
  | 'uninitialized'
  | 'partial'
  | 'initialized'
  | 'stale-version'
  | 'cleanup-needed'
  | 'migration-required'

export type ToolInitReadiness = 'unavailable' | 'uninitialized' | 'partial' | 'initialized'
export type ToolInitIssue = 'stale-version' | 'cleanup-needed' | 'migration-required'

/** Pinned source version used when a runtime CLI version is not supplied by the Server owner. */
export const PINNED_AGENT_GENERATOR_VERSION = '2.5.0'

/**
 * Physical delivery scope of one tool's skills inventory.
 *
 * OpenSpec 2.0 changed this model twice over: skills are written **once** to a global tree and each
 * tool's own folder becomes a link to it (a plain copy where a link cannot be made), while a project
 * may still opt into keeping its own copy (`--scope project`, or `skillsScope: project` once the
 * project already holds skills).
 *
 * The global root is **not** derivable from the project-relative `skillsDir`: a universal tool
 * reads the shared `~/.agents/skills` tree, while a non-universal tool reads its own global folder
 * that often has nothing to do with its project folder (`cursor` reads `~/.agents/skills` at global
 * scope but `.cursor/skills` in a project; `astrbot` reads `~/.astrbot/data/skills` globally but
 * `data/skills` in a project). Both forms therefore carry the absolute root, and a tool the
 * installer cannot deliver globally is project-only.
 */
export type ToolSkillsScope =
  | { kind: 'shared-global'; skillsRoot: string }
  | { kind: 'dedicated-global'; skillsRoot: string }
  | { kind: 'project'; skillsDir: string }
  | { kind: 'none' }

/** The shared skills root every vendor-neutral reader uses (upstream `~/.agents/skills`). */
export const SHARED_GLOBAL_SKILLS_ROOT = '.agents'

/** Upstream's project-scope marker: it lists the tools set up in this project. */
export const PROJECT_SKILLS_TARGET_MARKER = '.openspec-target'

/**
 * Resolve the skills scope for one registry entry under the **2.5 model**.
 *
 * `INSTALLER_AGENT_FACTS` is generated from the installer the pinned CLI depends on, because the
 * global root is a per-tool installer fact rather than a naming convention. A project-level
 * `skillsScope: project` choice is applied by `resolveProjectSkillsScope`.
 */
export function resolveToolSkillsScope(tool: ToolConfig): ToolSkillsScope {
  const facts = INSTALLER_AGENT_FACTS[tool.value]
  if (facts?.globalSkillsDir) {
    const root = facts.deliversToSharedGlobal
      ? resolveSharedGlobalSkillsDir()
      : resolve(resolveAgentHome(), facts.globalSkillsDir)
    return facts.deliversToSharedGlobal
      ? { kind: 'shared-global', skillsRoot: root }
      : { kind: 'dedicated-global', skillsRoot: root }
  }
  if (!facts) {
    // A registry-declared tool the installer catalog does not name. Keep the declared global root
    // when there is one; otherwise treat it as project-only rather than inventing a global path.
    if (tool.globalSkillsDir) {
      return {
        kind: 'dedicated-global',
        skillsRoot: resolveGlobalSkillsInventoryDir(tool.globalSkillsDir),
      }
    }
    if (tool.skillsDir) return { kind: 'project', skillsDir: tool.skillsDir }
    return { kind: 'none' }
  }
  // The installer names the tool but gives it no global folder: upstream cannot deliver it
  // globally, so an `init` that selects it writes project-scope artifacts.
  if (tool.skillsDir) return { kind: 'project', skillsDir: tool.skillsDir }
  return { kind: 'none' }
}

/**
 * Apply the project's skills-scope choice on top of a tool's capability.
 *
 * A project that keeps its own skills writes them under `<skillsDir>/skills`; otherwise a
 * globally-deliverable tool reads the global tree resolved above.
 */
export function resolveProjectSkillsScope(
  tool: ToolConfig,
  projectKeepsOwnSkills: boolean
): ToolSkillsScope {
  const scope = resolveToolSkillsScope(tool)
  // A project that keeps its own skills moves every tool into the project, dedicated-global ones
  // included: upstream's project install writes the shared `.agents/skills` tree plus each tool's
  // own folder under the project.
  if (scope.kind === 'none' || !projectKeepsOwnSkills || !tool.skillsDir) return scope
  return { kind: 'project', skillsDir: tool.skillsDir }
}

/** Resolve the home directory the same way the official CLI resolves user-global roots. */
function resolveAgentHome(): string {
  return process.env.USERPROFILE || process.env.HOME || homedir()
}

/** Resolve the absolute user-global skills inventory directory for a global root (e.g. `.minimax`). */
export function resolveGlobalSkillsInventoryDir(globalSkillsDir: string): string {
  return resolve(resolveAgentHome(), globalSkillsDir, 'skills')
}

/**
 * The absolute shared global skills directory (`<home>/.agents/skills`).
 *
 * Distinct from `resolveGlobalSkillsInventoryDir`, which answers a *dedicated* tool root.
 */
export function resolveSharedGlobalSkillsDir(): string {
  return resolve(resolveAgentHome(), SHARED_GLOBAL_SKILLS_ROOT, 'skills')
}

/** External user-global skills inventory roots observed by the Agent delivery projection. */
export function getExternalAgentSkillsObservationRoots(): string[] {
  const home = resolveAgentHome()
  const codexRoot = getExternalCodexCommandObservationRoot()
  // The shared tree and the installer lock live directly under `~/.agents`, and neither is a
  // `ToolConfig.globalSkillsDir`; without them a shared-root install or a lock rewrite is never
  // observed, so a retained projection cannot converge.
  const roots = new Set<string>([
    resolve(home, SHARED_GLOBAL_SKILLS_ROOT),
    resolveSharedGlobalSkillsDir(),
  ])
  for (const tool of AI_TOOLS) {
    // The installer facts carry the full root (already ending in `skills`); a registry-declared
    // tool only carries the parent. Both conventions are honored, never re-derived by appending.
    const facts = INSTALLER_AGENT_FACTS[tool.value]
    const root = facts?.globalSkillsDir
      ? resolve(home, facts.globalSkillsDir)
      : tool.globalSkillsDir
        ? resolveGlobalSkillsInventoryDir(tool.globalSkillsDir)
        : null
    if (root !== null && root !== codexRoot) roots.add(root)
  }
  return [...roots]
}

export interface ToolInitCleanupState {
  required: boolean
  kind: 'managed-global-prompts' | 'project-artifacts' | 'mixed'
  paths: string[]
  workflows: ToolWorkflowId[]
  replacementLabel: string
}

export interface ToolInitMigrationState {
  from: string
  to: string
  needsConsent: boolean
  workflows: ToolWorkflowId[]
  skillFiles: number
  commandFiles: number
}

export interface ToolInitState {
  toolId: string
  toolName: string
  status: ToolInitStatus
  readiness: ToolInitReadiness
  issues: ToolInitIssue[]
  hasAnyArtifacts: boolean
  expectedSkillCount: number
  presentExpectedSkillCount: number
  detectedSkillCount: number
  expectedCommandCount: number
  presentExpectedCommandCount: number
  detectedCommandCount: number
  missingSkillWorkflows: ToolWorkflowId[]
  missingCommandWorkflows: ToolWorkflowId[]
  unexpectedSkillWorkflows: ToolWorkflowId[]
  unexpectedCommandWorkflows: ToolWorkflowId[]
  legacyCommandWorkflows: ToolWorkflowId[]
  installedSkillWorkflows: ToolWorkflowId[]
  installedCommandWorkflows: ToolWorkflowId[]
  generatedByVersion: string | null
  /** Physical delivery scope of this tool's skills; global roots are observed, never mutated here. */
  skillsScope: ToolSkillsScope
  /** Former project roots still carrying OpenSpec-managed skills (Codex `.codex`). */
  legacySkillRoots: string[]
  /** Declared upstream: the tool needs an IDE/editor restart to load regenerated artifacts. */
  requiresIdeRestart: boolean
  /** Version-scoped reason when this CLI line never shipped the tool's command adapter. */
  commandSurfaceUnavailableReason: string | null
  cleanup?: ToolInitCleanupState
  migration?: ToolInitMigrationState
}

interface ArtifactEntry {
  workflow: ToolWorkflowId
  path: string
  legacyPaths?: readonly string[]
}

interface MigrationEvidence {
  state: ToolInitMigrationState
  skillPaths: ReadonlySet<string>
  commandPaths: ReadonlySet<string>
  skillArtifacts: readonly ArtifactEntry[]
  commandArtifacts: readonly ArtifactEntry[]
}

export interface ToolInitProjectionOptions {
  /**
   * Whether this project keeps its own skills (`--scope project`, or `skillsScope: project` on a
   * project that already held skills). Omitted means "detect it from `openspec/config.yaml`";
   * defaults to the 2.5 default, the one shared global copy.
   */
  projectKeepsOwnSkills?: boolean
  /**
   * The authored delivery policy.
   *
   * Accepted for shape compatibility only: OpenSpec 2.0 retired the key, so `skills` and
   * `commands` no longer select different artifacts. It must not be used to decide expected
   * counts — the CLI series owns that fact.
   */
  delivery: ToolInitDelivery
  workflows: readonly string[]
  generatorVersion?: string
  commandContents?: AgentCommandContentCatalog | null
  /** Tools whose command adapter this CLI line never shipped, with version-scoped reasons. */
  unavailableCommandTools?: Readonly<Record<string, string>> | null
  /**
   * Official inventory for the admitted CLI line. Defaults to the newest supported registry;
   * the Agent delivery projection passes the version-selected list so each admitted session
   * reports only its own tools' states (no later-line restart facts, no unshipped targets).
   */
  registry?: readonly ToolConfig[]
}

const ALL_TOOL_WORKFLOWS = [...OPSX_ALL_WORKFLOWS]

function toKnownWorkflows(workflows: readonly string[]): ToolWorkflowId[] {
  return workflows.filter(
    (workflow): workflow is ToolWorkflowId => workflow in TOOL_WORKFLOW_TO_SKILL_DIR
  )
}

function resolveCodexHome(): string {
  const configuredHome = process.env.CODEX_HOME?.trim()
  return resolve(configuredHome ? configuredHome : join(homedir(), '.codex'))
}

/** Return the external directory containing allowlisted managed legacy Codex prompts. */
export function getExternalCodexCommandObservationRoot(): string {
  return join(resolveCodexHome(), 'prompts')
}

function resolveCommandArtifact(
  projectDir: string,
  tool: ToolConfig,
  workflow: ToolWorkflowId,
  rootOverride?: string
): ArtifactEntry | null {
  if (!tool.command) return null
  const rebase = (pathTemplate: string): string => {
    if (!rootOverride || !tool.skillsDir || !pathTemplate.startsWith(`${tool.skillsDir}/`)) {
      return pathTemplate
    }
    return `${rootOverride}${pathTemplate.slice(tool.skillsDir.length)}`
  }
  return {
    workflow,
    path: resolve(
      projectDir,
      resolveAgentCommandPathTemplate(rebase(tool.command.pathTemplate), workflow)
    ),
    legacyPaths: tool.command.legacyPathTemplates?.map((pathTemplate) =>
      resolve(projectDir, resolveAgentCommandPathTemplate(rebase(pathTemplate), workflow))
    ),
  }
}

function getSkillArtifactsFromInventory(
  inventoryRoot: string,
  workflows: readonly ToolWorkflowId[] = ALL_TOOL_WORKFLOWS
): ArtifactEntry[] {
  return workflows.map((workflow) => ({
    workflow,
    path: resolve(inventoryRoot, TOOL_WORKFLOW_TO_SKILL_DIR[workflow], 'SKILL.md'),
  }))
}

function getSkillArtifacts(
  projectDir: string,
  skillsDir: string,
  workflows: readonly ToolWorkflowId[] = ALL_TOOL_WORKFLOWS
): ArtifactEntry[] {
  return getSkillArtifactsFromInventory(resolve(projectDir, skillsDir, 'skills'), workflows)
}

function getCommandArtifacts(
  projectDir: string,
  tool: ToolConfig,
  rootOverride?: string
): ArtifactEntry[] {
  return ALL_TOOL_WORKFLOWS.flatMap((workflow) => {
    const artifact = resolveCommandArtifact(projectDir, tool, workflow, rootOverride)
    return artifact ? [artifact] : []
  })
}

/**
 * Every `resolve()`-space observation root a one-shot inventory reads through. This is the same set
 * the removed `clearCache` sweep used to tear down; it is now the settlement net's input, so no
 * `settlePaths` caller ever has to restate it.
 */
function collectToolInitCacheRoots(projectDir: string): Set<string> {
  const cacheRoots = new Set<string>([
    resolve(projectDir),
    getExternalCodexCommandObservationRoot(),
    ...getExternalAgentSkillsObservationRoots(),
  ])
  for (const tool of AI_TOOLS) {
    if (tool.skillsDir) cacheRoots.add(resolve(projectDir, tool.skillsDir))
    for (const legacyRoot of tool.legacySkillsDirs ?? [])
      cacheRoots.add(resolve(projectDir, legacyRoot))
    for (const migration of tool.migrations ?? [])
      cacheRoots.add(resolve(projectDir, migration.from))
    for (const commandArtifact of getCommandArtifacts(projectDir, tool)) {
      cacheRoots.add(dirname(commandArtifact.path))
      for (const legacyPath of commandArtifact.legacyPaths ?? [])
        cacheRoots.add(dirname(legacyPath))
    }
  }
  return cacheRoots
}

async function readArtifactDirectory(dir: string): Promise<ReadonlySet<string>> {
  return new Set(await reactiveReadDir(dir, { includeHidden: true }))
}

async function getExistingInventorySkillPaths(
  inventoryRoot: string,
  entries: readonly ArtifactEntry[]
): Promise<Set<string>> {
  const rootEntries = await readArtifactDirectory(inventoryRoot)
  const presentEntries = entries.filter((entry) => rootEntries.has(basename(dirname(entry.path))))
  const directoryEntries = await Promise.all(
    presentEntries.map(async (entry) => ({
      entry,
      files: await readArtifactDirectory(dirname(entry.path)),
    }))
  )
  return new Set(
    directoryEntries
      .filter(({ entry, files }) => files.has(basename(entry.path)))
      .map(({ entry }) => entry.path)
  )
}

async function getExistingSkillPaths(
  projectDir: string,
  skillsDir: string,
  entries: readonly ArtifactEntry[],
  projectRootEntries: ReadonlySet<string>
): Promise<Set<string>> {
  const toolRoot = resolve(projectDir, skillsDir)
  if (!projectRootEntries.has(basename(toolRoot))) return new Set()

  const toolRootEntries = await readArtifactDirectory(toolRoot)
  if (!toolRootEntries.has('skills')) return new Set()

  return getExistingInventorySkillPaths(resolve(toolRoot, 'skills'), entries)
}

async function getExistingCommandPaths(entries: readonly ArtifactEntry[]): Promise<Set<string>> {
  const pathsByDirectory = new Map<string, string[]>()
  for (const entry of entries) {
    for (const path of [entry.path, ...(entry.legacyPaths ?? [])]) {
      const paths = pathsByDirectory.get(dirname(path)) ?? []
      paths.push(path)
      pathsByDirectory.set(dirname(path), paths)
    }
  }
  const directoryEntries = await Promise.all(
    [...pathsByDirectory].map(async ([directory, paths]) => ({
      paths,
      files: await readArtifactDirectory(directory),
    }))
  )
  return new Set(
    directoryEntries.flatMap(({ paths, files }) =>
      paths.filter((path) => files.has(basename(path)))
    )
  )
}

function hasExistingArtifact(entry: ArtifactEntry, existingPaths: ReadonlySet<string>): boolean {
  return (
    existingPaths.has(entry.path) ||
    (entry.legacyPaths?.some((legacyPath) => existingPaths.has(legacyPath)) ?? false)
  )
}

function hasLegacyArtifact(entry: ArtifactEntry, existingPaths: ReadonlySet<string>): boolean {
  return entry.legacyPaths?.some((legacyPath) => existingPaths.has(legacyPath)) ?? false
}

function resolveExistingArtifactPath(
  entry: ArtifactEntry,
  existingPaths: ReadonlySet<string>
): string | null {
  if (existingPaths.has(entry.path)) return entry.path
  return entry.legacyPaths?.find((legacyPath) => existingPaths.has(legacyPath)) ?? null
}

function collectExistingWorkflows(
  entries: readonly ArtifactEntry[],
  existingPaths: ReadonlySet<string>
): ToolWorkflowId[] {
  return entries
    .filter((entry) => hasExistingArtifact(entry, existingPaths))
    .map((entry) => entry.workflow)
}

function collectMissingWorkflows(
  entries: readonly ArtifactEntry[],
  existingPaths: ReadonlySet<string>
): ToolWorkflowId[] {
  return entries
    .filter((entry) => !hasExistingArtifact(entry, existingPaths))
    .map((entry) => entry.workflow)
}

function collectUnexpectedWorkflows(
  entries: readonly ArtifactEntry[],
  desiredWorkflowSet: ReadonlySet<ToolWorkflowId>,
  existingPaths: ReadonlySet<string>
): ToolWorkflowId[] {
  return entries
    .filter(
      (entry) =>
        !desiredWorkflowSet.has(entry.workflow) && hasExistingArtifact(entry, existingPaths)
    )
    .map((entry) => entry.workflow)
}

function collectLegacyWorkflows(
  entries: readonly ArtifactEntry[],
  existingPaths: ReadonlySet<string>
): ToolWorkflowId[] {
  return entries
    .filter((entry) => hasLegacyArtifact(entry, existingPaths))
    .map((entry) => entry.workflow)
}

function extractGeneratedByVersion(content: string | null): string | null {
  if (!content) return null
  return content.match(/^\s*generatedBy:\s*["']?([^"'\n]+)["']?\s*$/m)?.[1]?.trim() ?? null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Generator provenance recorded by the 2.x skills installer.
 *
 * 2.0 stopped stamping `generatedBy` into SKILL.md and instead records the release tag in the
 * `skills` package's lock file — the same provenance `npx skills` uses for its own bookkeeping.
 * Reading the frontmatter alone therefore reports every real 2.x install as unprovenanced,
 * which the readiness rule turns into a false `stale-version` issue.
 *
 * The lock is shared state, not a per-tool fact: upstream writes it once for the whole
 * `~/.agents/skills` install. `XDG_STATE_HOME` relocates it exactly as upstream resolves it.
 */
async function readSkillsLockProvenance(): Promise<string | null> {
  const stateHome = process.env.XDG_STATE_HOME
  const lockPath = stateHome
    ? resolve(stateHome, 'skills', '.skill-lock.json')
    : resolve(resolveAgentHome(), '.agents', '.skill-lock.json')
  const raw = await reactiveReadFile(lockPath)
  if (raw === null) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed) || !isRecord(parsed.skills)) return null
    for (const entry of Object.values(parsed.skills)) {
      if (!isRecord(entry) || typeof entry.ref !== 'string') continue
      // Upstream records `ref: v<version>`; the CLI version parser wants the bare version.
      const ref = entry.ref.trim().replace(/^v/, '')
      if (parseOpenSpecCliVersion(ref)) return ref
    }
    return null
  } catch {
    return null
  }
}

async function readGeneratedByVersion(
  entries: readonly ArtifactEntry[],
  existingPaths: ReadonlySet<string>
): Promise<string | null> {
  for (const entry of entries) {
    if (!existingPaths.has(entry.path)) continue
    const generatedByVersion = extractGeneratedByVersion(await reactiveReadFile(entry.path))
    if (generatedByVersion) return generatedByVersion
  }
  return null
}

async function areExpectedCommandContentsCurrent(
  toolId: string,
  entries: readonly ArtifactEntry[],
  existingPaths: ReadonlySet<string>,
  commandContents: AgentCommandContentCatalog | null | undefined
): Promise<boolean> {
  if (entries.length === 0) return false
  const expectedContents = commandContents?.[toolId]
  if (!expectedContents) return false
  for (const entry of entries) {
    const path = resolveExistingArtifactPath(entry, existingPaths)
    const expectedContent = expectedContents[entry.workflow]
    if (!path || expectedContent === undefined) return false
    const actualContent = await reactiveReadFile(path)
    if (
      actualContent === null ||
      !isEquivalentAgentCommandContent(toolId, actualContent, expectedContent)
    ) {
      return false
    }
  }
  return true
}

/**
 * Series-aware generator currency.
 *
 * Artifacts whose `generatedBy` stamp names the admitted line (stable 2.5.x) are
 * current; every below-admitted generator (the whole 1.x history through the retired 2.4
 * window) plus unparseable or future stamps is stale. The pinned constant never
 * feeds this comparison — it is fallback display only and never fabricates a
 * live version.
 */
function isCurrentGeneratedByVersion(version: string | null, hasAnyArtifacts: boolean): boolean {
  if (!hasAnyArtifacts) return true
  // Absence is not evidence of staleness. The 2.x line records provenance only for global
  // installs (the skills lock); a project-scope install writes none at all, so requiring a stamp
  // would report every such project as stale right after a successful init. `stale-version` is
  // therefore claimed only when a stamp exists and names a line this build does not admit.
  if (version === null) return true
  return parseOpenSpecCliSeries(version) !== null
}

async function collectCodexCleanup(
  cleanup: AgentManagedGlobalPromptCleanup
): Promise<ToolInitCleanupState | undefined> {
  const promptRoot = getExternalCodexCommandObservationRoot()
  const promptFiles = await readArtifactDirectory(promptRoot)
  const managedFiles = Object.entries(cleanup.managedFiles).filter(([fileName]) =>
    promptFiles.has(fileName)
  )
  if (managedFiles.length === 0) return undefined
  return {
    required: true,
    kind: cleanup.kind,
    paths: managedFiles.map(([fileName]) => join(promptRoot, fileName)),
    workflows: toKnownWorkflows(managedFiles.flatMap(([, workflows]) => workflows)),
    replacementLabel: cleanup.replacementLabel,
  }
}

function cleanupPatternMatches(fileName: string, patternName: string): boolean {
  const escaped = patternName.replace(/[.+?^${}()|[\]\\]/gu, '\\$&').replaceAll('*', '.*')
  return new RegExp(`^${escaped}$`, 'u').test(fileName)
}

function isAmbiguousProjectCleanupPattern(tool: ToolConfig, pattern: string): boolean {
  if (!pattern.includes('opsx-*') || !tool.command) return false
  const commandPatterns = [
    tool.command.pathTemplate,
    ...(tool.command.legacyPathTemplates ?? []),
  ].map((pathTemplate) => pathTemplate.replace('{workflow}', '*'))
  return commandPatterns.includes(pattern)
}

async function collectProjectCleanup(
  projectDir: string,
  tool: ToolConfig,
  cleanup: AgentProjectCleanup,
  projectRootEntries: ReadonlySet<string>,
  extraPatterns: readonly string[] = []
): Promise<{ paths: string[]; workflows: ToolWorkflowId[] }> {
  const paths: string[] = []
  const workflows: string[] = []
  for (const pattern of [...cleanup.patterns, ...extraPatterns]) {
    if (isAmbiguousProjectCleanupPattern(tool, pattern)) continue
    const rootName = pattern.split('/')[0]
    if (!rootName || !projectRootEntries.has(rootName)) continue
    const absolutePattern = resolve(projectDir, pattern)
    if (!pattern.includes('*')) {
      const parentEntries = await readArtifactDirectory(dirname(absolutePattern))
      if (parentEntries.has(basename(absolutePattern))) paths.push(absolutePattern)
      continue
    }
    const directory = dirname(absolutePattern)
    const filePattern = basename(absolutePattern)
    const entries = await readArtifactDirectory(directory)
    for (const fileName of entries) {
      if (!cleanupPatternMatches(fileName, filePattern)) continue
      paths.push(join(directory, fileName))
      const workflow = fileName
        .replace(/^opsx-/u, '')
        .replace(/^openspec-/u, '')
        .replace(/\.(?:prompt\.)?(?:md|toml|prompt)$/u, '')
      workflows.push(workflow)
    }
  }
  return { paths, workflows: toKnownWorkflows(workflows) }
}

async function collectCleanup(
  projectDir: string,
  tool: ToolConfig,
  projectRootEntries: ReadonlySet<string>
): Promise<ToolInitCleanupState | undefined> {
  if (!tool.cleanup) return undefined
  const globalCleanup =
    tool.cleanup.kind === 'managed-global-prompts'
      ? await collectCodexCleanup(tool.cleanup)
      : undefined
  const projectCleanup = await collectProjectCleanup(
    projectDir,
    tool,
    tool.cleanup.kind === 'project-patterns'
      ? tool.cleanup
      : { kind: 'project-patterns', patterns: [] },
    projectRootEntries,
    tool.cleanup.kind === 'managed-global-prompts' ? tool.cleanup.projectPatterns : []
  )
  const paths = [...projectCleanup.paths, ...(globalCleanup?.paths ?? [])]
  if (paths.length === 0) return undefined
  const workflows = [...new Set([...projectCleanup.workflows, ...(globalCleanup?.workflows ?? [])])]
  return {
    required: true,
    kind:
      projectCleanup.paths.length > 0 && globalCleanup
        ? 'mixed'
        : globalCleanup
          ? 'managed-global-prompts'
          : 'project-artifacts',
    paths,
    workflows,
    replacementLabel: globalCleanup?.replacementLabel ?? 'OpenSpec 2.5 Agent delivery',
  }
}

async function collectMigrationEvidence(
  projectDir: string,
  tool: ToolConfig,
  projectRootEntries: ReadonlySet<string>
): Promise<MigrationEvidence | undefined> {
  for (const migration of tool.migrations ?? []) {
    const skillArtifacts = getSkillArtifacts(projectDir, migration.from)
    const commandArtifacts = getCommandArtifacts(projectDir, tool, migration.from)
    const skillPaths = await getExistingSkillPaths(
      projectDir,
      migration.from,
      skillArtifacts,
      projectRootEntries
    )
    const commandPaths = await getExistingCommandPaths(commandArtifacts)
    const workflows = [
      ...new Set([
        ...collectExistingWorkflows(skillArtifacts, skillPaths),
        ...collectExistingWorkflows(commandArtifacts, commandPaths),
      ]),
    ]
    if (workflows.length === 0) continue
    return {
      state: {
        ...migration,
        workflows,
        skillFiles: collectExistingWorkflows(skillArtifacts, skillPaths).length,
        commandFiles: collectExistingWorkflows(commandArtifacts, commandPaths).length,
      },
      skillPaths,
      commandPaths,
      skillArtifacts,
      commandArtifacts,
    }
  }
  return undefined
}

function resolveSummaryStatus(
  readiness: ToolInitReadiness,
  issues: readonly ToolInitIssue[]
): ToolInitStatus {
  if (issues.includes('migration-required')) return 'migration-required'
  if (issues.includes('cleanup-needed')) return 'cleanup-needed'
  if (issues.includes('stale-version')) return 'stale-version'
  return readiness
}

/**
 * Whether this project asked to keep its own skills copy.
 *
 * OpenSpec records the choice as `skillsScope: project` in `openspec/config.yaml`. This is a
 * read-only single-key peek, not a config parser: anything unreadable (missing file, bad YAML, a
 * different value) means "no, use the shared copy", which is also the upstream default.
 */
/**
 * Whether this project keeps its own skills.
 *
 * Two independent pieces of evidence, because the config key alone is not the installed truth:
 * a project-scope install writes the shared project tree with upstream's `.openspec-target` marker
 * (and `init` chooses project scope by itself when a selected tool cannot be delivered globally),
 * while `skillsScope: project` records the same choice in authoring space. Either one means every
 * tool reads its project tree.
 */
async function projectKeepsOwnSkills(projectDir: string): Promise<boolean> {
  try {
    const marker = await reactiveReadFile(
      join(projectDir, SHARED_GLOBAL_SKILLS_ROOT, 'skills', PROJECT_SKILLS_TARGET_MARKER)
    )
    if (marker !== null) return true
    const config = await reactiveReadFile(join(projectDir, 'openspec', 'config.yaml'))
    if (config === null) return false
    return /^skillsScope:\s*project\s*$/m.test(config)
  } catch {
    return false
  }
}

async function projectToolInitStates(
  projectDir: string,
  options: ToolInitProjectionOptions
): Promise<ToolInitState[]> {
  const desiredWorkflows = toKnownWorkflows(options.workflows)
  const desiredWorkflowSet = new Set(desiredWorkflows)
  const projectRootEntries = await readArtifactDirectory(projectDir)
  const keepsOwnSkills = options.projectKeepsOwnSkills ?? (await projectKeepsOwnSkills(projectDir))
  // One shared install, one lock: read it once for every shared-global tool instead of per tool.
  const sharedSkillsProvenance = await readSkillsLockProvenance()

  const officialRegistry = options.registry ?? AI_TOOLS
  return Promise.all(
    officialRegistry.map(async (tool) => {
      const skillsScope = resolveProjectSkillsScope(tool, keepsOwnSkills)
      if (!tool.available || skillsScope.kind === 'none') {
        return {
          toolId: tool.value,
          toolName: tool.name,
          status: 'unavailable',
          readiness: 'unavailable',
          issues: [],
          hasAnyArtifacts: false,
          commandSurfaceUnavailableReason: null,
          expectedSkillCount: 0,
          presentExpectedSkillCount: 0,
          detectedSkillCount: 0,
          expectedCommandCount: 0,
          presentExpectedCommandCount: 0,
          detectedCommandCount: 0,
          missingSkillWorkflows: [],
          missingCommandWorkflows: [],
          unexpectedSkillWorkflows: [],
          unexpectedCommandWorkflows: [],
          legacyCommandWorkflows: [],
          installedSkillWorkflows: [],
          installedCommandWorkflows: [],
          generatedByVersion: null,
          skillsScope,
          legacySkillRoots: [],
          requiresIdeRestart: tool.requiresIdeRestart === true,
        } satisfies ToolInitState
      }

      // OpenSpec 2.0 retired `delivery`: every admitted tool now gets skills, and no tool gets
      // command files. The policy value is kept only so pre-2.0 projects keep parsing; it must not
      // gate what we report as expected. Command artifacts survive as legacy evidence, which is
      // exactly what `shouldInspectCommands` now asks: is there anything old on disk to explain.
      const shouldGenerateSkills = true
      const shouldGenerateCommands = false
      /**
       * The one root this tool reads skills from.
       *
       * The scope already resolved it: a global scope carries the absolute installer root (the
       * shared tree or the tool's own), and a project scope resolves under the project. There is no
       * second derivation here — the earlier "tool folder under home" guess was wrong for 31 of the
       * 87 tools (`cursor` and `amp` read `~/.agents/skills`, `astrbot` reads
       * `~/.astrbot/data/skills`, `eve` cannot be delivered globally at all).
       */
      const deliveryRoot =
        skillsScope.kind === 'project'
          ? resolve(projectDir, skillsScope.skillsDir, 'skills')
          : skillsScope.skillsRoot
      const deliveredSkillArtifacts = getSkillArtifactsFromInventory(deliveryRoot)
      // Legacy command files can only exist in a project, and only from a pre-2.0 run; a
      // global-scope entry has no project folder of its own to inspect.
      const shouldInspectCommands = skillsScope.kind === 'project'
      const commandArtifacts = shouldInspectCommands ? getCommandArtifacts(projectDir, tool) : []
      const existingSkillPaths = await getExistingInventorySkillPaths(
        deliveryRoot,
        deliveredSkillArtifacts
      )
      // A project-scope tool folder only exists when the project itself holds it; keep the
      // project-root guard so a missing folder is not read as an empty one.
      if (
        skillsScope.kind === 'project' &&
        !projectRootEntries.has(basename(resolve(projectDir, skillsScope.skillsDir)))
      ) {
        existingSkillPaths.clear()
      }
      const existingCommandPaths = shouldInspectCommands
        ? await getExistingCommandPaths(commandArtifacts)
        : new Set<string>()

      const expectedSkillArtifacts = shouldGenerateSkills
        ? deliveredSkillArtifacts.filter((entry) => desiredWorkflowSet.has(entry.workflow))
        : []
      const expectedCommandArtifacts = shouldGenerateCommands
        ? commandArtifacts.filter((entry) => desiredWorkflowSet.has(entry.workflow))
        : []
      const missingSkillWorkflows = collectMissingWorkflows(
        expectedSkillArtifacts,
        existingSkillPaths
      )
      const missingCommandWorkflows = collectMissingWorkflows(
        expectedCommandArtifacts,
        existingCommandPaths
      )
      const unexpectedSkillWorkflows = collectUnexpectedWorkflows(
        deliveredSkillArtifacts,
        shouldGenerateSkills ? desiredWorkflowSet : new Set<ToolWorkflowId>(),
        existingSkillPaths
      )
      const unexpectedCommandWorkflows = collectUnexpectedWorkflows(
        commandArtifacts,
        shouldGenerateCommands ? desiredWorkflowSet : new Set<ToolWorkflowId>(),
        existingCommandPaths
      )
      const installedSkillWorkflows = collectExistingWorkflows(
        deliveredSkillArtifacts,
        existingSkillPaths
      )
      const installedCommandWorkflows = collectExistingWorkflows(
        commandArtifacts,
        existingCommandPaths
      )
      const legacyCommandWorkflows = collectLegacyWorkflows(commandArtifacts, existingCommandPaths)
      const migrationEvidence = await collectMigrationEvidence(projectDir, tool, projectRootEntries)
      const cleanup = await collectCleanup(projectDir, tool, projectRootEntries)
      const skillGeneratedByVersion =
        (await readGeneratedByVersion(deliveredSkillArtifacts, existingSkillPaths)) ??
        // 2.x global skills are not stamped in SKILL.md; their provenance is the installer lock.
        // Applying it only when something is actually delivered keeps an uninstalled tool
        // unprovenanced rather than inheriting another tool's install.
        ((skillsScope.kind === 'shared-global' || skillsScope.kind === 'dedicated-global') &&
        installedSkillWorkflows.length > 0
          ? sharedSkillsProvenance
          : null) ??
        (migrationEvidence
          ? await readGeneratedByVersion(
              migrationEvidence.skillArtifacts,
              migrationEvidence.skillPaths
            )
          : null)
      const expectedSkillCount = expectedSkillArtifacts.length
      const expectedCommandCount = expectedCommandArtifacts.length
      const detectedSkillCount = installedSkillWorkflows.length
      const detectedCommandCount = installedCommandWorkflows.length
      const hasAnyArtifacts =
        detectedSkillCount +
          detectedCommandCount +
          (migrationEvidence?.state.workflows.length ?? 0) >
        0
      const hasSkillArtifacts = detectedSkillCount + (migrationEvidence?.state.skillFiles ?? 0) > 0
      const commandContentsCurrent =
        !hasSkillArtifacts &&
        detectedCommandCount > 0 &&
        (await areExpectedCommandContentsCurrent(
          tool.value,
          expectedCommandArtifacts,
          existingCommandPaths,
          options.commandContents
        ))
      const generatedByVersion =
        skillGeneratedByVersion ??
        (commandContentsCurrent
          ? (options.generatorVersion ?? PINNED_AGENT_GENERATOR_VERSION)
          : null)
      const isInitialized =
        missingSkillWorkflows.length === 0 &&
        missingCommandWorkflows.length === 0 &&
        unexpectedSkillWorkflows.length === 0 &&
        unexpectedCommandWorkflows.length === 0
      const migration = migrationEvidence?.state
      const readiness: ToolInitReadiness = !hasAnyArtifacts
        ? 'uninitialized'
        : isInitialized
          ? 'initialized'
          : 'partial'
      const issues: ToolInitIssue[] = []
      if (!isCurrentGeneratedByVersion(generatedByVersion, hasAnyArtifacts)) {
        issues.push('stale-version')
      }
      if (cleanup) issues.push('cleanup-needed')
      if (migration) issues.push('migration-required')

      return {
        toolId: tool.value,
        toolName: tool.name,
        status: resolveSummaryStatus(readiness, issues),
        readiness,
        issues,
        hasAnyArtifacts,
        expectedSkillCount,
        presentExpectedSkillCount: expectedSkillCount - missingSkillWorkflows.length,
        detectedSkillCount,
        expectedCommandCount,
        presentExpectedCommandCount: expectedCommandCount - missingCommandWorkflows.length,
        detectedCommandCount,
        missingSkillWorkflows,
        missingCommandWorkflows,
        unexpectedSkillWorkflows,
        unexpectedCommandWorkflows,
        legacyCommandWorkflows,
        installedSkillWorkflows,
        installedCommandWorkflows,
        generatedByVersion,
        skillsScope,
        legacySkillRoots: [...(tool.legacySkillsDirs ?? [])],
        requiresIdeRestart: tool.requiresIdeRestart === true,
        commandSurfaceUnavailableReason: options.unavailableCommandTools?.[tool.value] ?? null,
        cleanup,
        migration,
      } satisfies ToolInitState
    })
  )
}

/** Read a fresh one-shot Project Agent artifact inventory. */
export async function getToolInitStates(
  projectDir: string,
  options: ToolInitProjectionOptions
): Promise<ToolInitState[]> {
  // Freshness is settlement, not retirement: re-read every registration these roots cover before
  // reading. The primitive is pool- and lease-independent (a server's first one-shot can run before
  // any attach) and non-destructive, so a retained projection of the same project in this process
  // keeps its refreshers.
  await settlePaths([...collectToolInitCacheRoots(projectDir)])
  return projectToolInitStates(projectDir, options)
}

/** Create a retained Agent inventory task executed by one ReactiveContext. */
export function createToolInitStateProjection(
  projectDir: string,
  options: ToolInitProjectionOptions
): () => Promise<ToolInitState[]> {
  // Retain every version-scoped fact for the projection's whole lifetime so a replacement
  // emission can never fall back to the global newest inventory: the admitted CLI line that
  // selected this registry stays authoritative across reactive re-observation.
  const projectionOptions = {
    delivery: options.delivery,
    workflows: [...options.workflows],
    projectKeepsOwnSkills: options.projectKeepsOwnSkills,
    generatorVersion: options.generatorVersion,
    commandContents: options.commandContents,
    unavailableCommandTools: options.unavailableCommandTools ?? null,
    registry: options.registry ? options.registry.map((tool) => ({ ...tool })) : undefined,
  } satisfies ToolInitProjectionOptions
  return () => projectToolInitStates(projectDir, projectionOptions)
}

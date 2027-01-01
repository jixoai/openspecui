/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Generate the installer-catalog half of the Agent registry from the `skills` package the
 *    pinned CLI itself depends on, rather than hand-transcribing 38 tool entries.
 * 2. Emit a plain data module so the registry stays the only typed owner of the shapes.
 * 3. Fail loudly when the pinned catalog cannot be read, so a broken capture never ships as
 *    an empty (and therefore silently wrong) inventory.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 * 2026-12-23 (update-openspec-cli-242): rotate the pinned skills dependency path from
 *   1.9.0 to the CLI's 1.10.1 (measured catalogs byte-equal; no generated data change).
 * 2027-01-01 (update-openspec-cli-25): rotate the pinned skills dependency path to the CLI's
 *   1.11.0: goose and zencoder become universal/shared-delivery facts; inventory stays 87.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const REPO = path.resolve(import.meta.dirname, '..')
const SKILLS_DIST = path.join(
  REPO,
  'node_modules/.pnpm/skills@1.11.0/node_modules/skills/dist/index.mjs'
)
const REGISTRY = path.join(REPO, 'packages/core/src/agent-delivery-registry.ts')
const OUT = path.join(REPO, 'packages/core/src/installer-catalog-tools.ts')

/** Public OpenSpec ids that differ from the installer's own agent ids. */
const ALIASES = {
  agents: 'universal',
  auggie: 'augment',
  claude: 'claude-code',
  codeartsagent: 'codearts-agent',
  factory: 'droid',
  gemini: 'gemini-cli',
  hermes: 'hermes-agent',
  iflow: 'iflow-cli',
  kilocode: 'kilo',
  kimi: 'kimi-code-cli',
  kiro: 'kiro-cli',
  qwen: 'qwen-code',
  roocode: 'roo',
  vibe: 'mistral-vibe',
}

const { getSupportedAgents } = await import(pathToFileURL(SKILLS_DIST).href)
const agents = getSupportedAgents()
if (!Array.isArray(agents) || agents.length === 0) {
  throw new Error(`The pinned skills catalog answered no agents (${SKILLS_DIST}).`)
}

const registrySource = readFileSync(REGISTRY, 'utf8')
// Slice to the admitted array only: the retired-tool block below it also carries `value:` rows,
// and folding a retired tool back into the facts table would resurrect it for lookups.
const body = registrySource.slice(
  registrySource.indexOf('export const AGENT_DELIVERY_REGISTRY'),
  registrySource.indexOf('export interface RetiredAgentTool')
)
const declaredIds = [...body.matchAll(/\n {4}value: '([^']+)'/g)].map((match) => match[1])
if (declaredIds.length === 0) {
  throw new Error('Could not read the declared registry ids; refusing to emit a partial catalog.')
}
const covered = new Set(declaredIds.map((id) => ALIASES[id] ?? id))

/** Home-relative suffix for a global skills root (`/Users/me/.x/skills` -> `.x/skills`). */
function homeRelative(globalSkillsDir) {
  if (!globalSkillsDir) return null
  const parts = globalSkillsDir.split(path.sep)
  const index = parts.findIndex((part) => part.startsWith('.'))
  return index < 0 ? null : parts.slice(index).join('/')
}

/**
 * Every declared tool's installer identity and global delivery root.
 *
 * The project-relative `skillsDir` cannot answer "where does this tool read skills on this
 * machine": a universal tool reads the shared `~/.agents/skills` root, a non-universal tool reads
 * its own global folder (which is often unrelated to its project folder — `cursor` reads
 * `~/.cursor/skills` at global scope but `.agents/skills` in a project, and `astrbot` reads
 * `~/.astrbot/data/skills` at global scope but `data/skills` in a project). Upstream decides both
 * with `installerAgent(tool).globalSkillsDir` plus the universal rule below, so this table is
 * generated rather than re-derived at runtime.
 *
 * `installerAgent` falls back to the `universal` agent for any id the catalog does not name, which
 * is why an unknown tool still resolves to the shared root.
 */
const agentsById = new Map(agents.map((agent) => [agent.id, agent]))

function installerFacts(value) {
  const agent = agentsById.get(ALIASES[value] ?? value) ?? agentsById.get('universal')
  if (!agent) throw new Error(`The pinned catalog has no universal agent; cannot resolve ${value}.`)
  // Upstream's `globalDirectories()` writes a shared root for every universal agent except the two
  // Antigravity variants, which keep their dedicated folder.
  const deliversToSharedGlobal =
    agent.universal && agent.id !== 'antigravity' && agent.id !== 'antigravity-cli'
  return {
    value,
    installerId: agent.id,
    universal: agent.universal === true,
    deliversToSharedGlobal,
    // Keep the declared value: `null` is upstream's own "cannot be installed globally" gate
    // (`supportsGlobalSkills`), which forces a selecting project into project scope. Overwriting it
    // with the shared root would claim a global delivery upstream refuses to perform.
    globalSkillsDir: homeRelative(agent.globalSkillsDir),
  }
}

/** One ToolConfig convention: `globalSkillsDir` is the parent of the tool's `skills/` folder. */
function homeRelativeParent(globalSkillsDir) {
  const full = homeRelative(globalSkillsDir)
  return full === null ? null : path.posix.dirname(full)
}

const entries = agents
  .filter((agent) => !covered.has(agent.id) && agent.id !== 'windsurf')
  .map((agent) => ({
    value: agent.id,
    name: agent.name,
    skillsDir: agent.projectSkillsDir ? path.posix.dirname(agent.projectSkillsDir) : null,
    // `ToolConfig.globalSkillsDir` means "this tool owns a dedicated global folder" (registry rows
    // use `.minimax`). A universal tool's global delivery is the shared `~/.agents/skills` tree,
    // which is not a dedicated folder: keeping it here made project detection probe the shared
    // tree and report unrelated universal tools as installed. `INSTALLER_AGENT_FACTS` keeps the
    // full truth (root + `deliversToSharedGlobal`) for scope resolution.
    globalSkillsDir: installerFacts(agent.id).deliversToSharedGlobal
      ? null
      : homeRelativeParent(agent.globalSkillsDir),
    detectionPaths: agent.projectSkillsDir ? [agent.projectSkillsDir] : [],
  }))
  .sort((left, right) => left.value.localeCompare(right.value))

if (entries.length === 0) {
  throw new Error('No catalog-only tools were found; the registry already covers the catalog?')
}

const lines = [
  '/**',
  ' * Orthogonal intents (generated 2026-12-07 Asia/Shanghai; regenerated 2027-01-01):',
  ' * 1. Carry the installer-catalog half of the OpenSpec 2.5 Agent inventory as plain data.',
  ' * 2. Stay generated: `scripts/capture-installer-catalog.mjs` writes this from the same `skills`',
  ' *    package the pinned CLI depends on, so the list cannot drift from upstream by hand-editing.',
  ' * 3. Name no command artifact: these tools are skills-only targets, which is exactly the 2.0',
  ' *    delivery model (no command files exist for any tool any more).',
  ' *',
  ' * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"',
  ' * Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"',
  ' */',
  '',
  'export interface InstallerCatalogTool {',
  '  value: string',
  '  name: string',
  "  /** Project-local parent of the tool's `skills/` folder; null when it has no project root. */",
  '  skillsDir: string | null',
  '  /** Home-relative global skills root (e.g. `.aider-desk/skills`); null when it has none. */',
  '  globalSkillsDir: string | null',
  '  detectionPaths: readonly string[]',
  '}',
  '',
  '/**',
  ` * ${entries.length} admitted tools that only the installer catalog declares.`,
  ' *',
  ' * Generated — do not edit by hand; rerun `node scripts/capture-installer-catalog.mjs`.',
  ' */',
  'export const INSTALLER_CATALOG_TOOLS: readonly InstallerCatalogTool[] = [',
]

for (const entry of entries) {
  lines.push('  {')
  lines.push(`    value: '${entry.value}',`)
  lines.push(`    name: ${JSON.stringify(entry.name)},`)
  lines.push(`    skillsDir: ${entry.skillsDir === null ? 'null' : `'${entry.skillsDir}'`},`)
  lines.push(
    `    globalSkillsDir: ${entry.globalSkillsDir === null ? 'null' : `'${entry.globalSkillsDir}'`},`
  )
  lines.push(
    `    detectionPaths: ${entry.detectionPaths.length ? `['${entry.detectionPaths[0]}']` : '[]'},`
  )
  lines.push('  },')
}
lines.push(']')
lines.push('')

const factValues = [...new Set([...declaredIds, ...entries.map((entry) => entry.value)])].sort()
const facts = factValues.map(installerFacts)
const withoutGlobal = facts
  .filter((fact) => fact.globalSkillsDir === null)
  .map((fact) => fact.value)
if (withoutGlobal.length === 0) {
  throw new Error('Every tool reported a global skills root; the universal fallback is broken.')
}

lines.push(
  "/** One tool's installer identity and the root it reads skills from at global scope. */"
)
lines.push('export interface InstallerAgentFacts {')
lines.push('  /** Project-relative parent of the tool folder, e.g. `.claude`. */')
lines.push('  readonly value: string')
lines.push('  readonly installerId: string')
lines.push('  readonly universal: boolean')
lines.push(
  '  /** True when the global install writes the shared `~/.agents/skills` root for it. */'
)
lines.push('  readonly deliversToSharedGlobal: boolean')
lines.push(
  '  /** Home-relative global skills root; null when the tool cannot be delivered globally. */'
)
lines.push('  readonly globalSkillsDir: string | null')
lines.push('}')
lines.push('')
lines.push('/**')
lines.push(` * Installer facts for all ${facts.length} admitted tools.`)
lines.push(' *')
lines.push(
  ' * Generated — do not edit by hand; rerun `node scripts/capture-installer-catalog.mjs`.'
)
lines.push(' */')
lines.push('export const INSTALLER_AGENT_FACTS: Readonly<Record<string, InstallerAgentFacts>> = {')
for (const fact of facts) {
  lines.push(`  ${JSON.stringify(fact.value)}: {`)
  lines.push(`    value: ${JSON.stringify(fact.value)},`)
  lines.push(`    installerId: ${JSON.stringify(fact.installerId)},`)
  lines.push(`    universal: ${fact.universal},`)
  lines.push(`    deliversToSharedGlobal: ${fact.deliversToSharedGlobal},`)
  lines.push(
    `    globalSkillsDir: ${fact.globalSkillsDir === null ? 'null' : JSON.stringify(fact.globalSkillsDir)},`
  )
  lines.push('  },')
}
lines.push('}')
lines.push('')

writeFileSync(OUT, lines.join('\n'))

// The generator writes long one-per-line members that Prettier re-wraps; run the repository's own
// formatter so a regeneration never leaves `format:check` red.
const { execFileSync } = await import('node:child_process')
execFileSync(process.execPath, [
  path.join(REPO, 'node_modules/prettier/bin/prettier.cjs'),
  '--write',
  OUT,
])

console.log(
  `[capture-installer-catalog] wrote ${entries.length} catalog tools and ${facts.length} installer fact rows to ${path.relative(REPO, OUT)}`
)

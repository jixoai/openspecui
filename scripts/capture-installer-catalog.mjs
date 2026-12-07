/**
 * Orthogonal intents (created 2026-12-07 Asia/Shanghai):
 * 1. Generate the installer-catalog half of the Agent registry from the `skills` package the
 *    pinned CLI itself depends on, rather than hand-transcribing 38 tool entries.
 * 2. Emit a plain data module so the registry stays the only typed owner of the shapes.
 * 3. Fail loudly when the pinned catalog cannot be read, so a broken capture never ships as
 *    an empty (and therefore silently wrong) inventory.
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const REPO = path.resolve(import.meta.dirname, '..')
const SKILLS_DIST = path.join(
  REPO,
  'node_modules/.pnpm/skills@1.9.0/node_modules/skills/dist/index.mjs'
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
const body = registrySource.slice(registrySource.indexOf('export const AGENT_DELIVERY_REGISTRY'))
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

const entries = agents
  .filter((agent) => !covered.has(agent.id) && agent.id !== 'windsurf')
  .map((agent) => ({
    value: agent.id,
    name: agent.name,
    skillsDir: agent.projectSkillsDir ? path.posix.dirname(agent.projectSkillsDir) : null,
    globalSkillsDir: homeRelative(agent.globalSkillsDir),
    detectionPaths: agent.projectSkillsDir ? [agent.projectSkillsDir] : [],
  }))
  .sort((left, right) => left.value.localeCompare(right.value))

if (entries.length === 0) {
  throw new Error('No catalog-only tools were found; the registry already covers the catalog?')
}

const lines = [
  '/**',
  ' * Orthogonal intents (generated 2026-12-07 Asia/Shanghai):',
  ' * 1. Carry the installer-catalog half of the OpenSpec 2.3 Agent inventory as plain data.',
  ' * 2. Stay generated: `scripts/capture-installer-catalog.mjs` writes this from the same `skills`',
  ' *    package the pinned CLI depends on, so the list cannot drift from upstream by hand-editing.',
  ' * 3. Name no command artifact: these tools are skills-only targets, which is exactly the 2.0',
  ' *    delivery model (no command files exist for any tool any more).',
  ' *',
  ' * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"',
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

writeFileSync(OUT, lines.join('\n'))
console.log(
  `[capture-installer-catalog] wrote ${entries.length} tools to ${path.relative(REPO, OUT)}`
)

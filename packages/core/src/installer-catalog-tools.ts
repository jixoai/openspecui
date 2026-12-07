/**
 * Orthogonal intents (generated 2026-12-07 Asia/Shanghai):
 * 1. Carry the installer-catalog half of the OpenSpec 2.3 Agent inventory as plain data.
 * 2. Stay generated: `scripts/capture-installer-catalog.mjs` writes this from the same `skills`
 *    package the pinned CLI depends on, so the list cannot drift from upstream by hand-editing.
 * 3. Name no command artifact: these tools are skills-only targets, which is exactly the 2.0
 *    delivery model (no command files exist for any tool any more).
 *
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 */

export interface InstallerCatalogTool {
  value: string
  name: string
  /** Project-local parent of the tool's `skills/` folder; null when it has no project root. */
  skillsDir: string | null
  /** Home-relative global skills root (e.g. `.aider-desk/skills`); null when it has none. */
  globalSkillsDir: string | null
  detectionPaths: readonly string[]
}

/**
 * 38 admitted tools that only the installer catalog declares.
 *
 * Generated — do not edit by hand; rerun `node scripts/capture-installer-catalog.mjs`.
 */
export const INSTALLER_CATALOG_TOOLS: readonly InstallerCatalogTool[] = [
  {
    value: 'adal',
    name: 'AdaL',
    skillsDir: '.adal',
    globalSkillsDir: '.adal/skills',
    detectionPaths: ['.adal/skills'],
  },
  {
    value: 'aider-desk',
    name: 'AiderDesk',
    skillsDir: '.aider-desk',
    globalSkillsDir: '.aider-desk/skills',
    detectionPaths: ['.aider-desk/skills'],
  },
  {
    value: 'antigravity-cli',
    name: 'Antigravity CLI',
    skillsDir: '.agents',
    globalSkillsDir: '.gemini/config/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'astrbot',
    name: 'AstrBot',
    skillsDir: 'data',
    globalSkillsDir: '.astrbot/data/skills',
    detectionPaths: ['data/skills'],
  },
  {
    value: 'autohand-code',
    name: 'Autohand Code CLI',
    skillsDir: '.autohand',
    globalSkillsDir: '.autohand/skills',
    detectionPaths: ['.autohand/skills'],
  },
  {
    value: 'codemaker',
    name: 'Codemaker',
    skillsDir: '.codemaker',
    globalSkillsDir: '.codemaker/skills',
    detectionPaths: ['.codemaker/skills'],
  },
  {
    value: 'cortex',
    name: 'Cortex Code',
    skillsDir: '.cortex',
    globalSkillsDir: '.snowflake/cortex/skills',
    detectionPaths: ['.cortex/skills'],
  },
  {
    value: 'deepagents',
    name: 'Deep Agents',
    skillsDir: '.agents',
    globalSkillsDir: '.deepagents/agent/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'dexto',
    name: 'Dexto',
    skillsDir: '.agents',
    globalSkillsDir: '.agents/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'eve',
    name: 'Eve',
    skillsDir: 'agent',
    globalSkillsDir: null,
    detectionPaths: ['agent/skills'],
  },
  {
    value: 'firebender',
    name: 'Firebender',
    skillsDir: '.agents',
    globalSkillsDir: '.firebender/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'fx',
    name: 'fx',
    skillsDir: '.agents',
    globalSkillsDir: '.agents/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'goose',
    name: 'Goose',
    skillsDir: '.goose',
    globalSkillsDir: '.config/goose/skills',
    detectionPaths: ['.goose/skills'],
  },
  {
    value: 'inference-sh',
    name: 'inference.sh',
    skillsDir: '.inferencesh',
    globalSkillsDir: '.inferencesh/skills',
    detectionPaths: ['.inferencesh/skills'],
  },
  {
    value: 'jazz',
    name: 'Jazz',
    skillsDir: '.jazz',
    globalSkillsDir: '.jazz/skills',
    detectionPaths: ['.jazz/skills'],
  },
  {
    value: 'kimchi',
    name: 'Kimchi',
    skillsDir: '.kimchi',
    globalSkillsDir: '.config/kimchi/harness/skills',
    detectionPaths: ['.kimchi/skills'],
  },
  {
    value: 'kode',
    name: 'Kode',
    skillsDir: '.kode',
    globalSkillsDir: '.kode/skills',
    detectionPaths: ['.kode/skills'],
  },
  {
    value: 'loaf',
    name: 'Loaf',
    skillsDir: '.agents',
    globalSkillsDir: '.agents/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'mcpjam',
    name: 'MCPJam',
    skillsDir: '.mcpjam',
    globalSkillsDir: '.mcpjam/skills',
    detectionPaths: ['.mcpjam/skills'],
  },
  {
    value: 'moxby',
    name: 'Moxby',
    skillsDir: '.moxby',
    globalSkillsDir: '.moxby/skills',
    detectionPaths: ['.moxby/skills'],
  },
  {
    value: 'mux',
    name: 'Mux',
    skillsDir: '.mux',
    globalSkillsDir: '.mux/skills',
    detectionPaths: ['.mux/skills'],
  },
  {
    value: 'neovate',
    name: 'Neovate',
    skillsDir: '.neovate',
    globalSkillsDir: '.neovate/skills',
    detectionPaths: ['.neovate/skills'],
  },
  {
    value: 'ona',
    name: 'Ona',
    skillsDir: '.ona',
    globalSkillsDir: '.ona/skills',
    detectionPaths: ['.ona/skills'],
  },
  {
    value: 'openclaw',
    name: 'OpenClaw',
    skillsDir: '.',
    globalSkillsDir: '.openclaw/skills',
    detectionPaths: ['skills'],
  },
  {
    value: 'openhands',
    name: 'OpenHands',
    skillsDir: '.openhands',
    globalSkillsDir: '.openhands/skills',
    detectionPaths: ['.openhands/skills'],
  },
  {
    value: 'pochi',
    name: 'Pochi',
    skillsDir: '.pochi',
    globalSkillsDir: '.pochi/skills',
    detectionPaths: ['.pochi/skills'],
  },
  {
    value: 'posit-assistant',
    name: 'Posit Assistant',
    skillsDir: '.posit/assistant',
    globalSkillsDir: '.posit/assistant/skills',
    detectionPaths: ['.posit/assistant/skills'],
  },
  {
    value: 'promptscript',
    name: 'PromptScript',
    skillsDir: '.agents',
    globalSkillsDir: null,
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'qoder-cn',
    name: 'Qoder CN',
    skillsDir: '.qoder',
    globalSkillsDir: '.qoder-cn/skills',
    detectionPaths: ['.qoder/skills'],
  },
  {
    value: 'reasonix',
    name: 'Reasonix',
    skillsDir: '.reasonix',
    globalSkillsDir: '.reasonix/skills',
    detectionPaths: ['.reasonix/skills'],
  },
  {
    value: 'replit',
    name: 'Replit',
    skillsDir: '.agents',
    globalSkillsDir: '.config/agents/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'sarvam-code',
    name: 'Sarvam Code',
    skillsDir: '.agents',
    globalSkillsDir: '.agents/skills',
    detectionPaths: ['.agents/skills'],
  },
  {
    value: 'tabnine-cli',
    name: 'Tabnine CLI',
    skillsDir: '.tabnine/agent',
    globalSkillsDir: '.tabnine/agent/skills',
    detectionPaths: ['.tabnine/agent/skills'],
  },
  {
    value: 'terramind',
    name: 'Terramind',
    skillsDir: '.terramind',
    globalSkillsDir: '.terramind/skills',
    detectionPaths: ['.terramind/skills'],
  },
  {
    value: 'tinycloud',
    name: 'Tinycloud',
    skillsDir: '.tinycloud',
    globalSkillsDir: '.tinycloud/skills',
    detectionPaths: ['.tinycloud/skills'],
  },
  {
    value: 'trae-cn',
    name: 'Trae CN',
    skillsDir: '.trae',
    globalSkillsDir: '.trae-cn/skills',
    detectionPaths: ['.trae/skills'],
  },
  {
    value: 'zencoder',
    name: 'Zencoder',
    skillsDir: '.zencoder',
    globalSkillsDir: '.zencoder/skills',
    detectionPaths: ['.zencoder/skills'],
  },
  {
    value: 'zenflow',
    name: 'Zenflow',
    skillsDir: '.zencoder',
    globalSkillsDir: '.zencoder/skills',
    detectionPaths: ['.zencoder/skills'],
  },
]

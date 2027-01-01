/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Execute the pinned OpenSpec 2.5.0 delivery contract against an isolated machine
 *    environment: the default init scope is **global**, so the default core profile writes
 *    seven skills (six workflows plus the `openspec` router) into `$HOME/.agents/skills/`
 *    and no project artifacts at all. Command generation is retired in 2.0, so no
 *    per-tool `commands/` tree exists on any scope.
 * 2. Prove `--scope project` delivers the shared project copy at `.agents/skills/` plus a
 *    `.openspec-target` tool list, and links a shared-global tool's own `skills/` folder
 *    (`.claude/skills`) into that canonical tree instead of writing a second copy.
 * 3. Prove init anchors empty directories with `.gitkeep`, restores missing anchors on
 *    re-init, and never overwrites existing files or anchors non-empty directories.
 * 4. Prove a pre-existing `.gitkeep` anchor is never followed or overwritten: a symlink
 *    anchor stays a symlink to its untouched target, and a regular anchor file keeps
 *    its content (upstream `ensureDirectoryAnchor` writes with the `wx` flag and
 *    tolerates EEXIST; this suite asserts that observable behavior only).
 * 5. Prove the 2.3 shared restart hint wording: the surface is `skills` on an IDE-resident
 *    tool (qoder), and the retired `refresh commands.` wording never appears.
 *
 * Original request (2026-10-25): "开工"
 *   — target-openspec-cli-15-line Slice 3 moved this suite to the v15 line (pinned
 *   1.15.0 executable through the openspec-cli-115 alias); the v14-era intents above
 *   are retained verbatim.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — update-openspec-cli-16-line Slice 2 rotates this suite to the v16 line: imports and
 *   identity literals move to the pinned 1.16.1 executable (openspec-cli-116 / v16
 *   helper); the historical v14/v15-era intents above are retained verbatim.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关issue"
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * 2026-11-11 (update-openspec-cli-17): window rotation of the pinned OpenSpec CLI to 1.17.0; identity literals rotate, no projection change.
 * 2026-12-07 (target/openspec-cli-2): 2.4 real behavior replaced every per-tool project
 *   artifact assertion. Measured on the pinned binary: default init scope is global (7
 *   skills in `$HOME/.agents/skills/`, 0 project files), `--scope project` is the opt-out
 *   that writes `.agents/skills/` + `.openspec-target` + a link tree, no scope generates
 *   command files, and the restart hint surface is now `skills`.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.5.0; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): matrix rotation to the pinned OpenSpec 2.5.0 executable inside the `>=2.5.0 <2.6.0` window; identity literals rotate, no projection change.

 */
import {
  access,
  lstat,
  mkdir,
  readdir,
  readFile,
  readlink,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createPinnedFixtureRoot,
  expectPinnedVersion,
  PINNED_OPENSPEC_V25_VERSIONS,
  pinnedFixtureEnv,
  removePinnedFixtureRoot,
  runPinnedOpenspec,
} from './__tests__/official-cli-v25-fixtures.js'

/**
 * The default core profile's skill ids on 2.3, plus the router skill every profile
 * installs. A profile with no workflows installs nothing, so the router is present
 * exactly when the six workflows are.
 */
const CORE_PROFILE_SKILLS = [
  'openspec',
  'openspec-apply-change',
  'openspec-archive-change',
  'openspec-explore',
  'openspec-propose',
  'openspec-sync-specs',
  'openspec-update-change',
] as const

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

describe('pinned OpenSpec 2.5 Agent delivery fixtures', () => {
  let fixtureRoot: string | null = null

  afterEach(async () => {
    await removePinnedFixtureRoot(fixtureRoot)
    fixtureRoot = null
  })

  for (const version of PINNED_OPENSPEC_V25_VERSIONS) {
    it(`delivers seven global skills for codeassistant and no project artifacts on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-codeassistant`)
      const project = join(fixtureRoot, 'project')
      const home = join(fixtureRoot, 'home')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)

      // Both XDG_CONFIG_HOME and XDG_DATA_HOME stay inside the fixture root: a leaked
      // machine-global profile would change the artifact counts, and a leaked data home
      // would reuse another fixture's skills lock.
      const result = await runPinnedOpenspec(
        version,
        ['init', project, '--tools', 'codeassistant'],
        project,
        env
      )
      expect(result.exitCode, result.stdout + '\n' + result.stderr).toBe(0)
      // 2.3 default scope is global and names the machine-wide folder.
      expect(result.stdout).toContain(
        '7 skills in ~/.agents/skills/ for every project on this machine'
      )
      // codeassistant's installer target is the universal `.agents` agent, so upstream asks
      // the user to link the folder itself rather than claiming a per-tool delivery.
      expect(result.stdout).toContain('Setup required for SourceCraft Code Assistant')
      // codeassistant is not IDE-resident: no restart hint is printed.
      expect(result.stdout).not.toContain('Restart your IDE')

      // The canonical copy is the delivery for a universal tool.
      const canonicalSkills = join(home, '.agents', 'skills')
      const skillDirs = await readdir(canonicalSkills)
      expect([...skillDirs].sort()).toEqual([...CORE_PROFILE_SKILLS])
      for (const skill of CORE_PROFILE_SKILLS) {
        const skillPath = join(canonicalSkills, skill, 'SKILL.md')
        expect(await pathExists(skillPath), skillPath).toBe(true)
      }
      // The router skill ships its own reference folder, which the projection must not
      // mistake for a workflow.
      expect(await pathExists(join(canonicalSkills, 'openspec', 'references', 'answers.md'))).toBe(
        true
      )

      // Command generation is retired in 2.0 on every scope: no `.codeassistant` tree at all,
      // and no `commands/` or `opsx-*` file anywhere in the project.
      expect(await pathExists(join(project, '.codeassistant'))).toBe(false)
      expect(await pathExists(join(project, '.agents'))).toBe(false)

      // Provenance moved out of SKILL.md frontmatter into the shared skills lock.
      const lock = JSON.parse(
        await readFile(join(fixtureRoot, 'state', 'skills', '.skill-lock.json'), 'utf8')
      ) as { version: number; skills: Record<string, { ref?: string }> }
      expect(lock.version).toBe(3)
      for (const skill of CORE_PROFILE_SKILLS) {
        expect(lock.skills[skill]?.ref, `${skill} lock ref`).toBe(`v${version}`)
      }
    }, 60_000)

    it(`anchors empty openspec directories with .gitkeep and restores only missing anchors on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-gitkeep-anchors`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      // Fresh init anchors both empty directories.
      expect(await pathExists(join(project, 'openspec', 'specs', '.gitkeep'))).toBe(true)
      expect(await pathExists(join(project, 'openspec', 'changes', 'archive', '.gitkeep'))).toBe(
        true
      )

      // Re-init restores a deleted anchor when the directory is empty again.
      await rm(join(project, 'openspec', 'specs', '.gitkeep'))
      const reinited = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(reinited.exitCode, reinited.stdout + '\n' + reinited.stderr).toBe(0)
      expect(await pathExists(join(project, 'openspec', 'specs', '.gitkeep'))).toBe(true)

      // A non-empty directory is never (re-)anchored and existing files survive.
      await rm(join(project, 'openspec', 'changes', 'archive', '.gitkeep'))
      await writeFile(
        join(project, 'openspec', 'changes', 'archive', 'real.md'),
        'existing content\n'
      )
      const reanchored = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(reanchored.exitCode, reanchored.stdout + '\n' + reanchored.stderr).toBe(0)
      expect(await pathExists(join(project, 'openspec', 'changes', 'archive', '.gitkeep'))).toBe(
        false
      )
      expect(
        await readFile(join(project, 'openspec', 'changes', 'archive', 'real.md'), 'utf8')
      ).toBe('existing content\n')
    }, 60_000)

    it(`never follows or overwrites a pre-existing .gitkeep anchor on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-gitkeep-symlink`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      // Replace the specs anchor with a symlink pointing outside the openspec tree;
      // a CLI that followed the anchor would truncate this target through the link.
      const targetPath = join(project, 'anchor-target.md')
      await writeFile(targetPath, 'protected target content\n')
      await rm(join(project, 'openspec', 'specs', '.gitkeep'))
      await symlink('../../anchor-target.md', join(project, 'openspec', 'specs', '.gitkeep'))

      // Replace the archive anchor with a regular file carrying its own content.
      await rm(join(project, 'openspec', 'changes', 'archive', '.gitkeep'))
      await writeFile(
        join(project, 'openspec', 'changes', 'archive', '.gitkeep'),
        'custom anchor content\n'
      )

      const reinited = await runPinnedOpenspec(
        version,
        ['init', project, '--tools=none'],
        project,
        env
      )
      expect(reinited.exitCode, reinited.stdout + '\n' + reinited.stderr).toBe(0)

      // The symlink anchor stays a symlink with the same target...
      const anchorStat = await lstat(join(project, 'openspec', 'specs', '.gitkeep'))
      expect(anchorStat.isSymbolicLink()).toBe(true)
      // ...its target is never followed, so the protected content survives intact.
      expect(await readFile(targetPath, 'utf8')).toBe('protected target content\n')
      // The regular anchor file keeps its exact content instead of being rewritten empty.
      expect(
        await readFile(join(project, 'openspec', 'changes', 'archive', '.gitkeep'), 'utf8')
      ).toBe('custom anchor content\n')
    }, 60_000)

    it(`prints the skills restart hint for qoder on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(`cli-${version.replace(/\./g, '')}-qoder-hint`)
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      const result = await runPinnedOpenspec(
        version,
        ['init', project, '--tools', 'qoder'],
        project,
        env
      )
      expect(result.exitCode, result.stdout + '\n' + result.stderr).toBe(0)
      // One shared module owns the wording for init and update, and 2.0 installs skills
      // only, so the surface it names is `skills`.
      expect(result.stdout).toContain('Restart your IDE to refresh skills.')
      // The 1.x command surface is retired: the old wording must never come back.
      expect(result.stdout).not.toContain('Restart your IDE to refresh commands.')
    }, 60_000)

    it(`delivers the shared project link tree for claude under --scope project with no command files on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-project-link-tree`
      )
      const project = join(fixtureRoot, 'project')
      const home = join(fixtureRoot, 'home')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)

      // `skillsScope: project` is the 2.3 opt-out that keeps skills in the repository.
      const result = await runPinnedOpenspec(
        version,
        ['init', project, '--tools', 'claude', '--scope', 'project'],
        project,
        env
      )
      expect(result.exitCode, result.stdout + '\n' + result.stderr).toBe(0)
      // The summary names both the canonical folder and the tool's linked folder.
      expect(result.stdout).toContain('7 skills in .agents/skills/ (also in .claude/skills/)')

      // One shared copy, one tool list. `own-files` marks a tool OpenSpec gave its own
      // files to (here the link tree), which is how update still knows the tool is set up.
      const canonicalSkills = join(project, '.agents', 'skills')
      const skillDirs = await readdir(canonicalSkills)
      expect([...skillDirs].sort()).toEqual([...CORE_PROFILE_SKILLS, '.openspec-target'].sort())
      for (const skill of CORE_PROFILE_SKILLS) {
        expect(await pathExists(join(canonicalSkills, skill, 'SKILL.md')), skill).toBe(true)
      }
      expect(await readFile(join(canonicalSkills, '.openspec-target'), 'utf8')).toBe(
        'claude own-files\n'
      )

      // The tool's own folder is a link tree into the canonical copy, not a second install.
      const linkDir = join(project, '.claude', 'skills')
      const linkEntries = await readdir(linkDir)
      expect([...linkEntries].sort()).toEqual([...CORE_PROFILE_SKILLS])
      for (const skill of CORE_PROFILE_SKILLS) {
        const linkPath = join(linkDir, skill)
        if (process.platform === 'win32') {
          // Git cannot carry a symlink into a teammate's checkout, so upstream copies the
          // skill instead of linking it at project scope on Windows.
          expect(await pathExists(join(linkPath, 'SKILL.md')), linkPath).toBe(true)
        } else {
          expect((await lstat(linkPath)).isSymbolicLink(), linkPath).toBe(true)
          // Relative links keep the tree portable, and each resolves back into `.agents/skills`.
          expect(await readlink(linkPath)).toBe(join('..', '..', '.agents', 'skills', skill))
        }
      }

      // Project scope writes nothing to the machine home on this tool's behalf.
      expect(await pathExists(join(home, '.agents', 'skills'))).toBe(false)
      expect(await pathExists(join(home, '.claude', 'skills'))).toBe(false)

      // Command generation is retired in 2.0 on this scope too: no commands tree exists.
      expect(await pathExists(join(project, '.claude', 'commands'))).toBe(false)
    }, 60_000)

    it(`delivers goose and zencoder only through the shared .agents tree on OpenSpec ${version}`, async () => {
      fixtureRoot = await createPinnedFixtureRoot(
        `cli-${version.replace(/\./g, '')}-goose-zencoder`
      )
      const project = join(fixtureRoot, 'project')
      const env = pinnedFixtureEnv(fixtureRoot)
      await mkdir(project, { recursive: true })

      await expectPinnedVersion(version, project, env)
      const initialized = await runPinnedOpenspec(
        version,
        ['init', project, '--tools', 'goose,zencoder', '--scope', 'project'],
        project,
        env
      )
      expect(initialized.exitCode, initialized.stdout + '\n' + initialized.stderr).toBe(0)

      // 2.5.0's installer catalog makes both tools universal: neither writes its own folder.
      expect(await pathExists(join(project, '.goose'))).toBe(false)
      expect(await pathExists(join(project, '.zencoder'))).toBe(false)
      const skillRoot = join(project, '.agents', 'skills')
      expect(await pathExists(join(skillRoot, 'openspec-explore', 'SKILL.md'))).toBe(true)
      const target = await readFile(join(skillRoot, '.openspec-target'), 'utf8')
      expect(target).toContain('goose')
      expect(target).toContain('zencoder')
      expect(target).not.toContain('own-files')
    }, 120_000)
  }
})

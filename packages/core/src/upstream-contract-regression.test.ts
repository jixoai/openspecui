/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Pin the official OpenSpec v1.4 through v2.5 source contracts used by OpenSpecUI.
 * 2. Prevent a version-gate-only adaptation from masking missing workflow or root behavior.
 * 3. Keep validation, archive, task, batch status, requirement-diff, and init-language
 *    fixtures traceable to first-party source.
 * 4. Hide fixture subprocess console windows (`windowsHide`) for uniform hidden-console execution on Windows.
 *
 * Original request (2026-08-14): "在Windows平台上，执行命令总是会弹出cmd窗口，这个可否统一隐藏，你先调查一下原因"
 * Original request (2026-07-15): "1.4、1.5、1.6 第一方合同回归测试。"
 * Original request (2026-08-01): adapt the complete OpenSpec 1.7 Agent delivery protocol for OpenSpecUI 7.
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11"
 * Original request (2026-09-03): "openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作。"
 * Original request (2026-09-12): rotate the reference pin assertion from v1.12.0 (e062b957) to the
 * released v1.13.0 tag (9d4e5974) for the OpenSpecUI 13 adaptation line.
 * Original request (2026-09-17): rotate the reference pin assertion from v1.13.0 (9d4e5974) to the
 * released v1.13.1 patch tag (634c557) inside the unchanged v13 window.
 * Original request (2026-09-26): rotate the reference pin assertion from v1.13.1 (634c557) to the
 * released v1.13.2 patch tag (db230978) inside the unchanged v13 window.
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 *   — rotate the reference pin assertion from v1.13.2 (db230978) to the released v1.14.0 tag
 *   (94ca9c1e) for the OpenSpecUI 14 adaptation line.
 * Original request (2026-10-06): "官方发布了 v1.14.1，请按照规范更新跟进这个版本"
 *   — rotate the reference pin assertion from v1.14.0 (94ca9c1e) to the released v1.14.1
 *   patch tag (87c3595) inside the unchanged v14 window.
 * Original request (2026-10-16): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — rotate the reference pin assertion from v1.14.1 (87c3595) to the released v1.14.2
 *   patch tag (f80d860f) inside the unchanged v14 window.
 * Original request (2026-10-24): "过了几天了，你看看 openspec 有没有更新。有的话我们就要继续跟进了"
 *   — rotate the reference pin assertion from v1.14.2 (f80d860f) to the released v1.14.3
 *   patch tag (c794978f) inside the unchanged v14 window.
 * 2026-10-25 (target-openspec-cli-15-line Slice 4): rotate the reference pin assertion from
 *   v1.14.3 (c794978f) to the released v1.15.0 tag (8e0288df) opening the OpenSpecUI 15 line.
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — rotate the reference pin assertion from v1.15.0 (8e0288df) to the released
 *   v1.16.0 tag (27c05157) opening the OpenSpecUI 16 line.
 * Original request (2026-11-07): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — in-window patch rotation moves the assertion from v1.16.0 (27c05157) to the released
 *   v1.16.1 tag (0fa4a970) inside the unchanged v16 window.
 * 2026-11-07 (update-openspec-cli-1161): in-window patch rotation of the pinned OpenSpec CLI to
 *   1.16.1; identity literals rotate, no projection change.
 * Original request (2026-11-11): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — the v17 admission line moves the pin from v1.16.1 (0fa4a970) to the released v1.17.0 tag
 *   (579fcac5) and opens the `>=1.17.0 <1.18.0` window.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to
 *   2.4.2 moves the reference pin assertion from v2.4.1 (28818247) to v2.4.2 (4f28a56a)
 *   inside the unchanged `>=2.4.0 <2.5.0` window; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): the v25 admission line moves the reference pin assertion
 *   from v2.4.2 (4f28a56a) to v2.5.0 (7c853de7) and pins the 2.5 source contract: required
 *   `trackingFiles` on apply instructions and the `tasks` deprecation note.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repositoryRoot = resolve(import.meta.dirname, '../../..')
const upstreamRoot = resolve(repositoryRoot, 'references/openspec')

function readAtTag(tag: 'v1.4.1' | 'v1.5.0', path: string): string {
  return execFileSync('git', ['-C', upstreamRoot, 'show', `${tag}:${path}`], {
    encoding: 'utf8',
    windowsHide: true,
  })
}

function readPinned(path: string): string {
  return readFileSync(resolve(upstreamRoot, path), 'utf8')
}

describe('first-party OpenSpec 1.4-1.7 contracts', () => {
  it('locks sync into the 1.4 core profile', () => {
    const profiles = readAtTag('v1.4.1', 'src/core/profiles.ts')

    expect(profiles).toContain(
      "CORE_WORKFLOWS = ['propose', 'explore', 'apply', 'sync', 'archive']"
    )
  })

  it('locks the 1.5 root provenance and Store command family', () => {
    const rootSelection = readAtTag('v1.5.0', 'src/core/root-selection.ts')
    const stores = readAtTag('v1.5.0', 'src/commands/store.ts')

    expect(rootSelection).toContain('source: OpenSpecRootSource;')
    expect(rootSelection).toContain('store_id?: string;')
    expect(rootSelection).toContain("resolveStoreRoot(pointer.value, globalDataDir, 'declared')")
    expect(rootSelection).toContain('resolveStoreRoot(options.store, options.globalDataDir)')
    for (const command of ['setup', 'register', 'unregister', 'remove', 'list', 'doctor']) {
      expect(stores).toContain(`.command('${command}`)
    }
  })

  it('preserves the v1.6 update profile and command delivery through the pinned v1.7 source', () => {
    const profiles = readPinned('src/core/profiles.ts')
    const skills = readPinned('src/core/shared/skill-generation.ts')
    const ohMyPi = readPinned('src/core/command-generation/adapters/oh-my-pi.ts')
    const trae = readPinned('src/core/command-generation/adapters/trae.ts')

    expect(profiles).toContain(
      "CORE_WORKFLOWS = ['propose', 'explore', 'apply', 'update', 'sync', 'archive']"
    )
    expect(skills).toContain("dirName: 'openspec-update-change', workflowId: 'update'")
    expect(ohMyPi).toContain("path.join('.omp', 'commands', `opsx-${commandId}.md`)")
    expect(trae).toContain("path.join('.trae', 'commands', `opsx-${commandId}.md`)")
  })

  it('preserves the v1.6 tracked-task, multiline, and archive safety fixes', () => {
    const taskProgress = readPinned('src/utils/task-progress.ts')
    const requirementText = readPinned('src/core/parsers/requirement-text.ts')
    const archive = readPinned('src/core/archive.ts')
    const specsApply = readPinned('src/core/specs-apply.ts')
    const rootInspection = readPinned('src/core/openspec-root.ts')

    expect(taskProgress).toContain('apply?.tracks')
    expect(taskProgress).toContain('resolveArtifactOutputs(changeDir, generates)')
    expect(requirementText).toContain('extractRequirementBody')
    expect(archive).toContain("'archive_spec_update_failed'")
    expect(specsApply).toContain(
      'current spec contains scenario(s) not present in the modified block'
    )
    expect(rootInspection).toContain('inspectOptionalPlanningDirectory')
  })

  it('pins the reference checkout to the official v2.5.0 commit', () => {
    const commit = execFileSync('git', ['-C', upstreamRoot, 'rev-parse', 'HEAD'], {
      encoding: 'utf8',
      windowsHide: true,
    }).trim()

    expect(commit).toBe('7c853de78c51fc31a2728296f38eae754b9798d5')
  })

  it('locks the 2.4 update dry-run UpdatePlan contract sources', () => {
    const updatePlan = readPinned('src/core/update-plan.ts')
    const cliIndex = readPinned('src/cli/index.ts')

    // Three-key plan: always present, always arrays, closed action/note unions.
    expect(updatePlan).toContain("export type UpdatePlanAction = 'add' | 'update' | 'delete'")
    // 2.0 added the four skill-reconcile notes; the decode widens with this union.
    expect(updatePlan).toContain('export type UpdatePlanNoteCode =')
    for (const code of [
      'legacy-tool-directories',
      'legacy-artifacts',
      'edited-skills',
      'global-skills',
      'removed-skills',
      'left-alone-skills',
    ]) {
      expect(updatePlan).toContain(`'${code}'`)
    }
    expect(updatePlan).toContain('changes: UpdatePlanChange[]')
    expect(updatePlan).toContain('notes: UpdatePlanNote[]')
    expect(updatePlan).toContain('failures: UpdatePlanFailure[]')
    // 2.4 adds the prompt fact and the machine-wide section; both are decoded as evidence.
    expect(updatePlan).toContain('asks: boolean')
    expect(updatePlan).toContain('globalSkills?:')

    // The --json contract is dry-run-only and fails with the shared status envelope.
    expect(cliIndex).toContain('--json is only available with --dry-run.')
    expect(cliIndex).toContain("fallbackCode: 'update_error'")
    expect(cliIndex).toContain('payload: { changes: [], notes: [], failures: [], asks: false }')
  })

  it('locks the 2.5 apply trackingFiles request and tasks deprecation sources', () => {
    const instructions = readPinned('src/commands/workflow/instructions.ts')
    const contract = readPinned('docs/agent-contract.md')
    const changeMetadata = readPinned('src/utils/change-metadata.ts')

    // Required 2.5 member listing every existing tracked task file; the parsed tasks list is
    // deprecated (still returned until the next major).
    expect(instructions).toContain('trackingFiles')
    expect(contract).toContain('trackingFiles')
    expect(contract).toContain('deprecated')
    // 2.5 distinguishes unreadable preset metadata from a plain change error.
    expect(changeMetadata).toContain("'preset_unreadable'")
  })

  it('locks the retained planning-completion, schemas sum type, and archived validation sources', () => {
    const instructionLoader = readPinned('src/core/artifact-graph/instruction-loader.ts')
    const schemas = readPinned('src/commands/workflow/schemas.ts')
    const rootSelection = readPinned('src/core/root-selection.ts')
    const validate = readPinned('src/commands/validate.ts')

    expect(instructionLoader).toContain('isPlanningComplete: isComplete,')
    expect(instructionLoader).toContain('/** Compatibility alias for isPlanningComplete */')
    expect(schemas).toContain('failurePayload: { schemas: [], root: null }')
    // 2.4 restructured this emission: a preset error may withhold `root`, so the failure payload
    // is spread first and `status` follows. The contract fact being locked is unchanged — one
    // spread payload plus the error diagnostic — so the assertion follows the new shape.
    expect(rootSelection).toContain('const payload = output.failurePayload ?? {}')
    expect(rootSelection).toContain(
      "...(root && 'root' in payload ? { root: toRootOutput(root) } : {})"
    )
    expect(rootSelection).toContain('status: [error.diagnostic],')
    expect(validate).toContain('options.archived')
    expect(validate).toContain('incomplete task')
  })

  it('locks the v1.11 batch status envelope, requirement diff, init language, and placeholder warning sources', () => {
    const status = readPinned('src/commands/workflow/status.ts')
    const changeShow = readPinned('src/commands/change.ts')
    const init = readPinned('src/core/init.ts')
    const purposeConstants = readPinned('src/core/validation/constants.ts')

    // Batch envelope: healthy/failure per-entry sum type and the empty-set message.
    expect(status).toContain(
      'type BatchStatusEntry = ChangeStatus | { changeName: string; status: StoreDiagnostic[] };'
    )
    expect(status).toContain("message: 'No active changes.'")
    expect(status).toContain("asStatus(error, 'change_error')")

    // Requirement diff: near-miss header warning plus the diff body attachment.
    expect(changeShow).toContain('diffRequirementBlock')
    expect(changeShow).toContain("Header differs from the main spec's")
    expect(changeShow).toContain(
      'so MODIFIED requirement "${block.name}" has nothing to diff against'
    )

    // init --language persists a fixed context block, not a new config key.
    expect(init).toContain('`Language: ${language}`')
    expect(init).toContain('All artifacts must be written in')

    // Validate gained the Purpose-placeholder warning class inside the issue level enum.
    expect(purposeConstants).toContain(
      "export const PURPOSE_PLACEHOLDER_PREFIX = 'TBD - created by archiving change '"
    )
  })
})

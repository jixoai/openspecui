/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Encode the shipped OpenSpecUI release line's OpenSpec CLI compatibility law.
 * 2. Classify current, supported non-current, unsupported, and unknown CLI versions.
 * 3. Express the accepted range and the recommended line as separate public facts.
 * 4. Derive per-command capabilities (including the 1.12+ findings report) from the detected
 *    admitted CLI version.
 * 5. Re-export the browser-safe contract schemas for renderer evidence boundaries.
 *
 * Original request (2026-07-15): "CLI 1.6 兼容性门禁。"
 * Owner clarification (2026-07-31): "6.* 本身就是适配 1.6.*；对于 1.7 只是兼容而已。"
 * Original request (2026-08-01): "v7不兼容1.6.x，明确要求必须使用 v1.7.x。"
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 * Original request (2026-10-25): "开工" — open the OpenSpecUI 15 admission window for
 * target-openspec-cli-15-line (research plan Round-B 9/10; >=1.15.0 <1.16.0, standalone scope).
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — open the OpenSpecUI 16 admission window for update-openspec-cli-16-line
 *   (Round-C 8.8/10; >=1.16.0 <1.17.0; 1.15 retires).
 * Original request (2026-11-11): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
 *   — open the OpenSpecUI 17 admission window: single-series >=1.17.0 <1.18.0,
 *   the command surface and Agent contract are byte-identical to 1.16, and the
 *   1.16 line becomes below-admitted.
 * Version mapping law: OpenSpecUI's major encodes the admitted CLI major+minor — 1.7 -> 7,
 *   1.13 -> 13, 1.17 -> 17, so the 2.3 line is OpenSpecUI 23 (not "the next major").
 * Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
 *   — open the OpenSpecUI 24 admission window: single-series >=2.4.0 <2.5.0. The previous round's
 *   detector missed v2.4.0/v2.4.1 because an ordinary `git fetch --tags` does not refresh an existing
 *   tag refspec; detection now requires `--prune --force` plus an independent npm/`ls-remote` check.
 * Original request (2026-12-05): "我看到的上游已经到 v2.3.0"
 *   — open the OpenSpecUI 23 admission window on a new major: >=2.3.0 <2.4.0. Upstream 2.0 is a
 *   declared breaking release (skills become one shared global copy with per-tool links, command
 *   files stop being generated, `delivery` retires, Amazon Q Developer retires), so this line
 *   rewrites the Agent delivery model rather than rotating constants; 2.1-2.3 add the router skill
 *   and lifecycle actions this line must project, which is why the floor opens at 2.3.0.
 * 2026-12-23 (update-openspec-cli-242): in-window patch rotation of the pinned OpenSpec CLI to 2.4.2; identity literals rotate, no projection change.
 * 2027-01-01 (update-openspec-cli-25): open the OpenSpecUI 25 admission window (>=2.5.0 <2.6.0).
 *   The 2.5 contract adds required `trackingFiles` on apply instructions and deprecates `tasks`;
 *   the command surface is unchanged and the 2.4 line is now below-admitted.
 */
export const OPENSPECUI_TARGET_MAJOR = 25
// Browser-safe contract schemas this surface re-exports for renderer evidence boundaries.
// Both modules import only zod, so this subpath stays free of Node-only module graphs
// (the Core barrel re-exports Node-bound values like reactive-fs and must not be imported
// as a value from browser code).
export { CliCommandTransportSchema } from './cli-contracts/command-result.js'
export {
  CliValidateFindingsResultSchema,
  CliValidateFindingsSchema,
  CliValidateReportSchema,
  isCliValidateFindings,
} from './cli-contracts/workflow.js'

// OpenSpecUI 25 opens a single-series window on a new major: stable CLI 2.5.x is published and
// fixture-verified (pinned v2.5.0). There is no admitted non-current series; 2.6 is not pre-claimed,
// and widening to it is a separately verified decision, so OPENSPEC_CLI_NEXT_SERIES_MIN_VERSION keeps
// >=2.6.0 blocked by default. The floor opens at 2.5.0, the first release of the line (there is no
// earlier 2.5 release), and the whole 2.4 window (OpenSpecUI 24) and earlier lines are retired.
export const OPENSPEC_CLI_TARGET_SERIES = '2.5'
export const OPENSPEC_CLI_SUPPORTED_SERIES = ['2.5'] as const
export const OPENSPEC_CLI_MIN_VERSION = '2.5.0'
export const OPENSPEC_CLI_TARGET_MIN_VERSION = '2.5.0'
export const OPENSPEC_CLI_RECOMMENDED_MIN_VERSION = '2.5.0'
export const OPENSPEC_CLI_NEXT_SERIES_MIN_VERSION = '2.6.0'
export const OPENSPEC_CLI_ACCEPTED_RANGE = '>=2.5.0 <2.6.0'
export const OPENSPEC_CLI_RECOMMENDED_RANGE = '>=2.5.0 <2.6.0'
export const OPENSPEC_CLI_REFERENCE_TAG_PATTERN = 'v2.5.*'

/** Per-command capabilities derived from one admitted OpenSpec CLI version. */
export interface OpenSpecCliCapabilities {
  /** `openspec schemas --json --store <id>` accepts the selector (OpenSpec 1.9+; the admitted 2.5 line). */
  schemasRootSelector: boolean
  /** `openspec validate --archived --json` exists (OpenSpec 1.9+; the admitted 2.5 line). */
  archivedValidation: boolean
  /** `openspec init --language <language>` exists (OpenSpec 1.10+). */
  initLanguage: boolean
  /** `openspec status --all --json` batch envelope exists (OpenSpec 1.11+; the admitted 2.5 line accepts the flag). */
  batchStatus: boolean
  /** `openspec show <change> --json --diff` requirement diffs exist (OpenSpec 1.11+; the admitted 2.5 line). */
  requirementDiff: boolean
  /** `openspec validate --report findings --json` exists (OpenSpec 1.12+; the admitted 2.5 line; explicit bulk scope required). */
  findingsReport: boolean
  /** `openspec update --dry-run --json` plans artifacts without writing (OpenSpec 1.15+; the admitted 2.5 line). */
  updateDryRun: boolean
  /**
   * `openspec lifecycle actions [--at <hook>] --json` resolves which named in-project actions attach
   * to workflow hooks (OpenSpec 2.3+; read-only, runs nothing).
   */
  lifecycleActions: boolean
}

/**
 * Derive command capabilities from one parsed CLI version.
 *
 * Only an admitted version — stable inside the accepted range — can select version-specific
 * capabilities. Unsupported forms (prereleases, >=2.6, below-range) and unparseable output
 * keep their mismatch evidence and expose no capability, so a page-level version bypass can
 * never manufacture a 2.5 command surface for a CLI the release line does not admit.
 */
export function deriveOpenSpecCliCapabilities(
  version: OpenSpecCliVersion | null
): OpenSpecCliCapabilities {
  if (!isAdmittedVersion(version)) {
    return {
      schemasRootSelector: false,
      archivedValidation: false,
      initLanguage: false,
      batchStatus: false,
      requirementDiff: false,
      findingsReport: false,
      updateDryRun: false,
      lifecycleActions: false,
    }
  }
  const onTargetSeries = isSeries(version, OPENSPEC_CLI_TARGET_SERIES)
  return {
    schemasRootSelector: true,
    archivedValidation: true,
    initLanguage: true,
    batchStatus: onTargetSeries,
    requirementDiff: onTargetSeries,
    findingsReport: onTargetSeries,
    updateDryRun: onTargetSeries,
    // 2.3 grew this surface: verified on the pinned executable (`openspec lifecycle --help` lists
    // `actions`, and a project without a `lifecycle:` block answers `{root, hooks: []}`).
    lifecycleActions: onTargetSeries,
  }
}

export interface OpenSpecCliVersion {
  major: number
  minor: number
  patch: number
  prerelease: string | null
}

/**
 * Compatibility classification for one detected CLI version.
 *
 * - `current`: stable version on the recommended target series.
 * - `supported`: stable version inside the accepted range but not on the target series.
 * - `unsupported`: stable version outside the accepted range, or any prerelease.
 * - `unknown`: the version output could not be parsed.
 */
export type OpenSpecCliCompatibilityStatus = 'current' | 'supported' | 'unsupported' | 'unknown'

export interface OpenSpecCliCompatibility {
  rawVersion: string | undefined
  version: OpenSpecCliVersion | null
  status: OpenSpecCliCompatibilityStatus
  supported: boolean
  recommended: boolean
  blocksCoreInteractions: boolean
  message: string
}

export function parseOpenSpecCliVersion(raw: string | undefined): OpenSpecCliVersion | null {
  if (!raw) return null
  const match = raw.match(/(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/)
  if (!match) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? null,
  }
}

export function formatOpenSpecCliVersion(version: OpenSpecCliVersion): string {
  const stableVersion = `${version.major}.${version.minor}.${version.patch}`
  return version.prerelease ? `${stableVersion}-${version.prerelease}` : stableVersion
}

export function compareOpenSpecCliVersions(
  left: OpenSpecCliVersion,
  right: OpenSpecCliVersion
): number {
  if (left.major !== right.major) return left.major - right.major
  if (left.minor !== right.minor) return left.minor - right.minor
  return left.patch - right.patch
}

function isSeries(version: OpenSpecCliVersion, series: string): boolean {
  const [major, minor] = series.split('.').map((part) => Number(part))
  return version.major === major && version.minor === minor
}

function isStable(version: OpenSpecCliVersion): boolean {
  return version.prerelease === null
}

/** True only for stable versions inside the accepted range (current or supported non-current). */
function isAdmittedVersion(version: OpenSpecCliVersion | null): version is OpenSpecCliVersion {
  if (!version || !isStable(version)) return false
  return isSeries(version, OPENSPEC_CLI_TARGET_SERIES) || isSupportedNonCurrentSeries(version)
}

function isSupportedNonCurrentSeries(version: OpenSpecCliVersion): boolean {
  const nonCurrentSeries = OPENSPEC_CLI_SUPPORTED_SERIES.filter(
    (series) => series !== OPENSPEC_CLI_TARGET_SERIES
  )
  return nonCurrentSeries.some((series) => isSeries(version, series))
}

export function classifyOpenSpecCliVersion(
  rawVersion: string | undefined
): OpenSpecCliCompatibility {
  const version = parseOpenSpecCliVersion(rawVersion)

  if (!version) {
    return {
      rawVersion,
      version: null,
      status: 'unknown',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
      message: `Unable to parse OpenSpec CLI version. Accepted: ${OPENSPEC_CLI_ACCEPTED_RANGE} (recommended ${OPENSPEC_CLI_RECOMMENDED_RANGE}).`,
    }
  }

  if (isStable(version) && isSeries(version, OPENSPEC_CLI_TARGET_SERIES)) {
    return {
      rawVersion,
      version,
      status: 'current',
      supported: true,
      recommended: true,
      blocksCoreInteractions: false,
      message: `OpenSpec CLI ${formatOpenSpecCliVersion(version)} matches the OpenSpecUI ${OPENSPECUI_TARGET_MAJOR}.x recommended ${OPENSPEC_CLI_TARGET_SERIES} line.`,
    }
  }

  if (isStable(version) && isSupportedNonCurrentSeries(version)) {
    return {
      rawVersion,
      version,
      status: 'supported',
      supported: true,
      recommended: false,
      blocksCoreInteractions: false,
      message: `OpenSpec CLI ${formatOpenSpecCliVersion(version)} is supported by OpenSpecUI ${OPENSPECUI_TARGET_MAJOR}.x (${OPENSPEC_CLI_ACCEPTED_RANGE}); the recommended line is ${OPENSPEC_CLI_RECOMMENDED_RANGE}.`,
    }
  }

  return {
    rawVersion,
    version,
    status: 'unsupported',
    supported: false,
    recommended: false,
    blocksCoreInteractions: true,
    message: `Detected OpenSpec CLI ${formatOpenSpecCliVersion(version)}, but OpenSpecUI ${OPENSPECUI_TARGET_MAJOR}.x accepts ${OPENSPEC_CLI_ACCEPTED_RANGE} and recommends ${OPENSPEC_CLI_RECOMMENDED_RANGE}; prereleases are not supported.`,
  }
}

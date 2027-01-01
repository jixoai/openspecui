/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Prove parsing of real OpenSpec CLI version output.
 * 2. Prove OpenSpecUI 25 admits only the single 2.5 series and recommends that line.
 * 3. Prove older lines (including the retired 1.17 v17 window, the 1.16 v16 window, the
 *    1.15 v15 window, the 1.14 v14 window, the 1.13 v13 window, the 1.12 v12 window, and the
 *    1.10/1.11 v11 window), the retired 2.3/2.4 windows, the future 2.6 series, prereleases, and
 *    unknown CLI versions remain blocked by default.
 * 4. Prove per-command capabilities follow the admitted series law: the 2.5 target
 *    series grants every capability including the findings report, and a bypassed
 *    unsupported version manufactures no command surface.
 *
 * Original request (2026-07-31): "目前这个版本先给它支持1.7.*，因为基本兼容。"
 * Owner clarification (2026-07-31): "6.* 本身就是适配 1.6.*；对于 1.7 只是兼容而已。"
 * Original request (2026-08-01): "v7不兼容1.6.x，明确要求必须使用 v1.7.x。"
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-08-28): "直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
 * Original request (2026-09-03): "Openspec 1.12.0 刚刚放出来，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
 * Original request (2026-10-25): "开工" — rotate the compat classification law to the
 * OpenSpecUI 15 window (>=1.15.0 <1.16.0; stable 1.16.0 upper bound stays blocked)
 * (target-openspec-cli-15-line Slice 1).
 * Original request (2026-11-04): "后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。"
 *   — rotate the compat classification law to the OpenSpecUI 16 window
 *   (>=1.16.0 <1.17.0; 1.15 retires; stable 1.17.0 stays blocked)
 * Original request (2026-11-11): rotate the compat classification law to the OpenSpecUI 17
 *   window (>=1.17.0 <1.18.0; 1.16 retires; stable 1.18.0 stays blocked).
 * 2026-11-11 (update-openspec-cli-17): the target line is 1.17; identity literals rotate,
 *   no projection change.
 * 2027-01-01 (update-openspec-cli-25): rotate the compat classification law to the OpenSpecUI 25
 *   window (>=2.5.0 <2.6.0; 2.4 retires; stable 2.6.0 stays blocked).
 */
import { describe, expect, it } from 'vitest'
import {
  classifyOpenSpecCliVersion,
  deriveOpenSpecCliCapabilities,
  OPENSPEC_CLI_ACCEPTED_RANGE,
  OPENSPEC_CLI_NEXT_SERIES_MIN_VERSION,
  OPENSPEC_CLI_RECOMMENDED_RANGE,
  OPENSPEC_CLI_REFERENCE_TAG_PATTERN,
  OPENSPEC_CLI_SUPPORTED_SERIES,
  OPENSPEC_CLI_TARGET_SERIES,
  OPENSPECUI_TARGET_MAJOR,
  parseOpenSpecCliVersion,
} from './openspec-compat.js'

describe('openspec CLI compatibility law', () => {
  it('parses versions from raw CLI output', () => {
    expect(parseOpenSpecCliVersion('2.3.0')).toEqual({
      major: 2,
      minor: 3,
      patch: 0,
      prerelease: null,
    })
    expect(parseOpenSpecCliVersion('openspec 1.13.0')).toEqual({
      major: 1,
      minor: 13,
      patch: 0,
      prerelease: null,
    })
    expect(parseOpenSpecCliVersion('openspec 2.3.0-rc.1')).toEqual({
      major: 2,
      minor: 3,
      patch: 0,
      prerelease: 'rc.1',
    })
  })

  it('anchors the OpenSpecUI 25 single-series range constants verbatim', () => {
    expect(OPENSPECUI_TARGET_MAJOR).toBe(25)
    expect(OPENSPEC_CLI_TARGET_SERIES).toBe('2.5')
    expect([...OPENSPEC_CLI_SUPPORTED_SERIES]).toEqual(['2.5'])
    expect(OPENSPEC_CLI_ACCEPTED_RANGE).toBe('>=2.5.0 <2.6.0')
    expect(OPENSPEC_CLI_RECOMMENDED_RANGE).toBe('>=2.5.0 <2.6.0')
    // The next-series boundary keeps >=2.6.0 blocked; only a separate verified
    // decision may widen this single-series window.
    expect(OPENSPEC_CLI_NEXT_SERIES_MIN_VERSION).toBe('2.6.0')
    expect(OPENSPEC_CLI_REFERENCE_TAG_PATTERN).toBe('v2.5.*')
  })

  it('classifies the 2.5 line as the current recommended OpenSpecUI 25 target line', () => {
    for (const version of ['2.5.0', '2.5.1', 'openspec 2.5.0']) {
      expect(classifyOpenSpecCliVersion(version)).toMatchObject({
        status: 'current',
        supported: true,
        recommended: true,
        blocksCoreInteractions: false,
      })
    }
  })

  it('blocks the retired 1.13/1.14/1.15/1.16/1.17 and 2.3/2.4 windows with actionable v25 range copy', () => {
    for (const version of [
      '2.4.0',
      '2.4.1',
      '2.4.2',
      '2.3.0',
      '2.3.1',
      '1.13.0',
      '1.13.2',
      '1.14.0',
      '1.14.3',
      '1.15.0',
      '1.15.2',
      '1.16.0',
      '1.16.1',
      '1.17.0',
      '1.17.1',
    ]) {
      const compatibility = classifyOpenSpecCliVersion(version)
      expect(compatibility).toMatchObject({
        status: 'unsupported',
        supported: false,
        recommended: false,
        blocksCoreInteractions: true,
      })
      expect(compatibility.message).toContain('>=2.5.0 <2.6.0')
      expect(compatibility.message).toContain(OPENSPEC_CLI_RECOMMENDED_RANGE)
    }
  })

  it('blocks versions below the OpenSpecUI 25 accepted range', () => {
    // 1.9.x was the v9 release line's target; 1.10/1.11 were the v11 window; 1.12 the
    // v12 window; 1.13 the v13 window; 1.14 the v14 window; 1.15 the v15 window; 1.16
    // the v16 window; v17 + later series lines block every older line by default.
    // The currently retained 1.16 line is a below-admitted boundary fact.
    expect(classifyOpenSpecCliVersion('1.16.1')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.14.3')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.13.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.12.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.11.2')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.10.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.9.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.9.5')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.8.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.7.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.6.1')).toMatchObject({
      status: 'unsupported',
      supported: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.5.1')).toMatchObject({
      status: 'unsupported',
      supported: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.3.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      blocksCoreInteractions: true,
    })
    // The stable next-series boundary: 2.6.0 is outside the accepted range and not
    // pre-claimed — blocked as a stable release, not only as an alpha.
    expect(classifyOpenSpecCliVersion('2.6.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('2.0.0')).toMatchObject({
      status: 'unsupported',
      supported: false,
      blocksCoreInteractions: true,
    })
  })

  it('blocks every prerelease, including prereleases inside the accepted range', () => {
    expect(classifyOpenSpecCliVersion('2.5.0-rc.1')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('2.5.1-beta.2')).toMatchObject({
      status: 'unsupported',
      supported: false,
      recommended: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('2.6.0-alpha')).toMatchObject({
      status: 'unsupported',
      supported: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion('1.13.0-rc.1')).toMatchObject({
      status: 'unsupported',
      supported: false,
      blocksCoreInteractions: true,
    })
  })

  it('names the accepted and recommended ranges in mismatch evidence', () => {
    const message = classifyOpenSpecCliVersion('1.16.0').message
    expect(message).toContain(OPENSPEC_CLI_ACCEPTED_RANGE)
    expect(message).toContain(OPENSPEC_CLI_RECOMMENDED_RANGE)
    expect(message).toContain(`${OPENSPECUI_TARGET_MAJOR}.x`)
  })

  it('blocks unknown versions', () => {
    expect(classifyOpenSpecCliVersion('dev')).toMatchObject({
      status: 'unknown',
      supported: false,
      blocksCoreInteractions: true,
    })
    expect(classifyOpenSpecCliVersion(undefined)).toMatchObject({
      status: 'unknown',
      supported: false,
      blocksCoreInteractions: true,
    })
  })
})

describe('deriveOpenSpecCliCapabilities admission boundary', () => {
  it('grants every capability, including the findings report and update dry run, to the admitted 2.5 series', () => {
    expect(deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('2.5.0'))).toEqual({
      schemasRootSelector: true,
      archivedValidation: true,
      initLanguage: true,
      batchStatus: true,
      requirementDiff: true,
      findingsReport: true,
      updateDryRun: true,
      lifecycleActions: true,
    })
    expect(deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion('2.5.5'))).toEqual({
      schemasRootSelector: true,
      archivedValidation: true,
      initLanguage: true,
      batchStatus: true,
      requirementDiff: true,
      findingsReport: true,
      updateDryRun: true,
      lifecycleActions: true,
    })
  })

  it('grants no capabilities to bypassed unsupported or unparseable versions', () => {
    for (const raw of [
      '2.6.0-alpha',
      '2.5.0-rc.1',
      '2.6.0',
      '2.4.2',
      '2.3.0',
      '1.16.1',
      '1.16.0',
      '1.14.3',
      '1.14.0',
      '1.13.2',
      '1.13.0',
      '1.12.0',
      '1.11.0',
      '1.10.0',
      '1.10.5',
      '1.9.0',
      '2.0.0',
      'garbage',
      undefined,
    ]) {
      expect(deriveOpenSpecCliCapabilities(parseOpenSpecCliVersion(raw))).toEqual({
        schemasRootSelector: false,
        archivedValidation: false,
        initLanguage: false,
        batchStatus: false,
        requirementDiff: false,
        findingsReport: false,
        updateDryRun: false,
        lifecycleActions: false,
      })
    }
    expect(deriveOpenSpecCliCapabilities(null)).toEqual({
      schemasRootSelector: false,
      archivedValidation: false,
      initLanguage: false,
      batchStatus: false,
      requirementDiff: false,
      findingsReport: false,
      updateDryRun: false,
      lifecycleActions: false,
    })
  })
})

<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. Make every checkpoint mechanically checkable against the pinned binary.
2. Keep the release-facts line open until the four independent facts exist.
3. Record the detection defect as its own checkpoint so this rotation cannot repeat it.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

# Checkpoints — update-openspec-cli-24

## CP1 — Detection and window

- [x] Detection uses both `git fetch --tags --prune --force` in the submodule and an independent
      source (`npm view @fission-ai/openspec dist-tags.latest`); the pinned tag is `v2.4.1` at
      `28818247`, and `v2.4.0` (`ba2f20bb`) is recorded as the in-window predecessor.
      The previous round's ordinary `git fetch --tags` is what hid both tags; that defect is recorded
      in the intake and the report.
- [x] `openspec-compat.ts` declares major 24, series `'2.4'`, range `>=2.4.0 <2.5.0`, next series
      `2.5.0`, tag pattern `v2.4.*`; 2.3.x and every older line are unsupported; 2.5 prereleases and
      `>=2.5.0` are blocked.
- [x] Per-member attribution is recorded and truthful: `asks`, `preset`, the store map, lifecycle
      `presets`, and `binding` are 2.4.0; `globalSkills`/edit detection and `skillsScope` persistence
      are **2.4.1 only**, so an absent `globalSkills` on a 2.4.0 session reads as "unobserved", never
      as "no machine-wide write". Proven by the `openspec-cli-240` floor fixture.
- [x] Every exact-commit literal rotated (`scripts/prepare-openspec-reference.mjs`,
      `upstream-contract-regression.test.ts`, `w2-project-binding-playwright.ts`,
      `root-context-cold-start.integration.test.ts`) and `node scripts/check-openspec-reference.mjs`
      exits 0.
- [x] `deriveOpenSpecCliCapabilities` still grants every gated capability on `2.4.x`, and grants none
      on `2.3.0`/`2.5.0`/prerelease.

## CP2 — Agent delivery registry

- [x] Registry series `'2.4'`; `parseOpenSpecCliSeries('2.4.1')` returns `'2.4'`,
      `parseOpenSpecCliSeries('2.3.0')` returns null, `'2.3'` is in the provenance union.
- [x] Generator baseline `'2.4.1'`; 2.4.1 artifacts read current, 2.3.0 artifacts read stale with
      historical evidence.
- [x] Inventory count stays 87 (upstream `AI_TOOLS`/installer catalog unchanged in the range) and
      `openSpecCliSeriesGeneratesCommands('2.4')` is `false`.

## CP3 — Consumed contract repairs

- [x] `CliUpdatePlanSchema` requires `asks` and admits optional `globalSkills`; a real 2.4.1 plan
      decodes with both, and the Config Agents preview renders `asks` and the global rows.
- [x] `parseOpsxEntityMetadata` accepts a preset-only `.openspec.yaml` (no spurious warning), reports
      the preset beside the preset's schema name, and still reports genuinely unusable metadata.
- [x] `ProjectBindingStore` admits the `{id, checkout}` map form; the string form stays `declared` with
      shared checkout; neither form becomes a diagnostic. **The write path preserves it**: the update
      payload, `updateProjectBindingContent`, and the UI draft all carry the kind, so a save no longer
      flattens a declared dedicated checkout.
- [x] `CliRootSchema` carries `binding` (it rides every root output, not only doctor);
      `CliLifecycleActionsSchema` and `CliLifecycleHookActionsSchema` carry `presets` in both shapes
      plus the `error` variant.
- [x] `projectKeepsOwnSkills` reads the 2.4 persisted `skillsScope: project`. Verified on the real
      binary: 2.4.1 writes it, 2.4.0 and 2.3.0 do not.

## CP4 — Fixtures and boundary

- [x] `openspec-cli-24` (2.4.1) proves the accepted matrix; `openspec-cli-23` (2.3.0) proves the
      below-admitted boundary rejects with identity and that 2.4-only members are absent;
      `openspec-cli-240` (2.4.0) proves the line's own floor emits `asks` without `globalSkills`.
- [x] Reference pin guard asserts the exact commit `28818247`. Red proof recorded: the guard exited 1
      with `must point to 1cd87c4e… but HEAD is 28818247` until the four stale constants rotated.

## CP5 — Truth surfaces

- [x] Living-spec deltas validate strict before archive; READMEs (repository + `README-zh` +
      `packages/cli/README.md`) and `AGENTS.md` state 2.4 / OpenSpecUI 24; changeset is major.
- [x] A mechanical repository-wide grep audit for every rotated literal found three real escapes that
      were then fixed: `scripts/diagnose-cli-runner.mjs` and `scripts/setup-example.ts` hand-mirror
      `OPENSPEC_CLI_TARGET_SERIES`, `w2-project-binding-playwright.ts` asserted the CLI version
      string, and the root `package.json` aliases had introduced an `openspec` bin that broke the
      Windows diagnostic fixture.

## CP6 — Delivery

- [x] Full gates green; PR #342 merged with verified `mergedAt` (2026-12-13T11:07:41Z, `98c0b9e8`);
      archive applied with `validate --specs` passing.
- [ ] Release 24.0.0 with four independent facts (main head, remote tags, GitHub Release, npm per
      package) and an unchanged `references/openspec` gitlink at `28818247`.

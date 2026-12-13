<!--
Orthogonal intents (created 2026-12-13 Asia/Shanghai):
1. Make every checkpoint mechanically checkable against the pinned binary.
2. Keep the release-facts line open until the four independent facts exist.
3. Record the detection defect as its own checkpoint so this rotation cannot repeat it.

Original request (2026-12-13): "官方都已经升级到 2.4.1 了"
-->

# Checkpoints — update-openspec-cli-24

## CP1 — Detection and window

- [ ] Detection uses both `git fetch --tags --prune --force` in the submodule and an independent
      source (`npm view @fission-ai/openspec dist-tags.latest`); the pinned tag is `v2.4.1` at
      `28818247`, and `v2.4.0` (`ba2f20bb`) is recorded as the in-window predecessor.
- [ ] `openspec-compat.ts` declares major 24, series `'2.4'`, range `>=2.4.0 <2.5.0`, next series
      `2.5.0`, tag pattern `v2.4.*`; 2.3.x and every older line are unsupported; 2.5 prereleases and
      `>=2.5.0` are blocked.
- [ ] Per-member attribution is recorded and truthful: `asks`, `preset`, the store map, lifecycle
      `presets`, and `binding` are 2.4.0; `globalSkills`/edit detection and `skillsScope` persistence
      are **2.4.1 only**, so an absent `globalSkills` on a 2.4.0 session reads as "unobserved", never
      as "no machine-wide write".
- [ ] Every exact-commit literal rotates (`scripts/prepare-openspec-reference.mjs`,
      `scripts/check-openspec-reference.mjs`, `upstream-contract-regression.test.ts`,
      `w2-project-binding-playwright.ts`, `root-context-cold-start.integration.test.ts`) and
      `node scripts/check-openspec-reference.mjs` exits 0.
- [ ] `deriveOpenSpecCliCapabilities` still grants the five gated capabilities on `2.4.x`, and grants
      none on `2.3.0`/`2.5.0`/prerelease.

## CP2 — Agent delivery registry

- [ ] Registry series `'2.4'`; `parseOpenSpecCliSeries('2.4.1')` returns `'2.4'`,
      `parseOpenSpecCliSeries('2.3.0')` returns null, `'2.3'` is in the provenance union.
- [ ] Generator baseline `'2.4.1'`; 2.4.1 artifacts read current, 2.3.0 artifacts read stale with
      historical evidence.
- [ ] Inventory count stays 87 (no tool added or removed in the range) and
      `openSpecCliSeriesGeneratesCommands('2.4')` is `false`.

## CP3 — Consumed contract repairs

- [ ] `CliUpdatePlanSchema` requires `asks` and admits optional `globalSkills`; a real 2.4.1 plan
      decodes with both, and the Config Agents preview renders `asks` and the global rows.
- [ ] `parseOpsxEntityMetadata` accepts a preset-only `.openspec.yaml` (no spurious warning) and
      still reports genuinely unusable metadata.
- [ ] `ProjectBindingStore` admits the `{id, checkout}` map form; the string form stays `declared` with
      shared checkout; neither form becomes a `store-not-*` diagnostic.
- [ ] `CliDoctorRootSchema` carries `binding`; `CliLifecycleActionsSchema` and
      `CliLifecycleHookActionsSchema` carry `presets`.
- [ ] `projectKeepsOwnSkills` reads the 2.4 persisted `skillsScope: project` (verified, not rewritten).

## CP4 — Fixtures and boundary

- [ ] `openspec-cli-24` (2.4.1) proves the accepted matrix including the five boundary discriminators;
      `openspec-cli-23` (2.3.0) proves the below-admitted boundary rejects with identity and that
      2.4-only members are absent.
- [ ] Reference pin guard asserts the exact commit `28818247`, with a red proof that the old prefix
      assertion would pass on a stale-looking describe string.

## CP5 — Truth surfaces

- [ ] Living-spec deltas validate strict; READMEs (repository + `packages/cli/README.md`) and
      `AGENTS.md` state 2.4 / OpenSpecUI 24; changeset is major.
- [ ] A mechanical repository-wide grep audit for every rotated literal (2.3.0, 2.4.0, 2.4.1, 23, 24,
      `1cd87c4e`, `28818247`, `v2.3.*`, `v2.4.*`, `openspec-cli-2`, `openspec-cli-23`,
      `openspec-cli-24`) returns only the intended keeps.

## CP6 — Delivery

- [ ] Full gates green; PR merged with verified `mergedAt`; archive applied with `validate --specs`
      passing.
- [ ] Release 24.0.0 with four independent facts (main head, remote tags, GitHub Release, npm per
      package) and an unchanged `references/openspec` gitlink at `28818247`.

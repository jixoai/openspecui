<!--
Orthogonal intents (created 2026-12-23 Asia/Shanghai):
1. Give every obligation a mechanically checkable red/green point and a named local owner.
2. Keep the pin rotation first and file-disjoint from the fixture proof and truth-surface work.
3. Name the deliberate historical keeps so a mechanical sweep cannot delete provenance.

Original request (2026-12-23): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Research plan — 2.4.2 rotation

## Slices

### S1 — identity rotation (serial)

Rotate the pinned identity on every current surface:

- `packages/core/src/__tests__/official-cli-v24-fixtures.ts` (`PINNED_OPENSPEC_V24_VERSIONS = ['2.4.2']`,
  bins key `'2.4.2'`, header).
- `packages/core/src/tool-init-state.ts` `PINNED_AGENT_GENERATOR_VERSION = '2.4.2'` and header.
- `packages/core/src/official-cli-v24-*.test.ts` live pin headings/literals and
  `official-cli-v24-preset-fixtures.test.ts` `PINNED = '2.4.2'`; keep historical feature-introduction
  lines (for example "2.4.1 patch proof ... 2.4.0 floor" and Original request strings) as history.
- `packages/core/src/opsx-kernel-cli-projection.test.ts` admitted sample and types `'2.4.1'` -> `'2.4.2'`;
  `packages/core/src/opsx-kernel-schemas-root.fixtures.test.ts` `PINNED_BINS` key.
- `packages/core/src/upstream-contract-regression.test.ts` pin test title/commit constant;
  `scripts/prepare-openspec-reference.mjs` `EXPECTED_COMMIT`.
- `packages/server/src/root-context-cold-start.integration.test.ts`,
  `packages/web/scripts/w2-project-binding-playwright.ts` commit + version expectations.
- Server/web admitted-session fixture version samples `'2.4.1'` -> `'2.4.2'`; historical test intent
  lines that explicitly record 2.4.1 as a feature-introduction history stay.
- `packages/core/src/agent-delivery-registry.ts` current-line comment and
  `agent-delivery-registry.test.ts` admitted table; `openspec-compat.ts` prose comments only — never
  modify range/floor constants or `openspec-compat.test.ts` in-window parse samples.
- `AGENTS.md` live pin + dated decision; `references/openspec` gitlink already records `4f28a56a`.

Falsifiers:
- Before S1 constants rotate, any v24 fixture that calls `expectPinnedVersion` fails on exact
  identity against alias `2.4.2`; this is identity-red evidence, not a contract regression.
- After rotation, every v24 fixture prints the pinned identity; no assertion is relaxed.
- Mechanical full-repo sweep command:
  `grep -rIn -E '2\\.4\\.1|28818247|openspec-cli-24' packages scripts README.md README-zh.md AGENTS.md CLAUDE.md packages/cli/README.md openspec/specs references/ui-sdk-adoption.md --exclude-dir=node_modules --exclude=CHANGELOG.md --exclude=pnpm-lock.yaml | grep -v 'openspec/changes/archive'`.
  Every remaining old hit must be classified as one of: floor/window facts, historical
  feature-introduction/provenance, in-window parse samples, or non-scope mentions. No live current-pin
  statement may remain `2.4.1`/`28818247`/`openspec-cli-24` alias unchanged except alias name constant
  (alias name stays `openspec-cli-24` by design; value changes).

### S2 — executable Explore-reference fixture proof (new file)

Create `packages/core/src/official-cli-v24-explore-reference-fixtures.test.ts` (new file only):

1. Project-scope `init --tools claude --scope project` on pinned 2.4.2 writes both
   `.agents/skills/openspec-explore/references/create-change.md` and `project-recovery.md`, and
   `SKILL.md` frontmatter carries `metadata.references: "ca4737a31c3c"`; assert content refers to the
   conditional create/recovery steps.
2. Remove `references/`; `update --dry-run --json` returns both `add` rows with `tool: "openspec"` and
   project-relative paths; dry-run leaves missing directory missing; a settled `update` restores both
   files and the following dry run has `changes: []`.
3. Global-scope init leaves project plan empty for those files; removing global references yields
   `globalSkills.write: "definite"` with both `~/.agents/skills/openspec-explore/references/...` rows
   `action: "add", edit: "clean"`.
4. The retained 2.4.0 floor `init --tools claude --scope project` lacks both reference files and the
   `metadata.references` field, proving 2.4.2-only behavior, not a 2.4.0 baseline.

Red point: before rotating the fixture helper constant (`PINNED_OPENSPEC_V24_VERSIONS`), the new
fixture's `expectPinnedVersion` rejects the still-2.4.1 alias; after S1 the fixture is green. Since
the behavior is new, the pre-change executable (2.4.1) lacks `references` in Explore install — record
the measured absence once as red evidence.

### S3 — truth surfaces, spec deltas, changeset

- `references/openspec-2.4.2-report.md` (done).
- Four spec deltas:
  - `openspec-cli-integration`: rotate pin literals in `CLI Discovery and Version Enforcement`
    (2.4.0/2.4.1/2.4.2 admitted; floor 2.4.0; pinned 2.4.2) and `OpenSpec 2.4 Typed Decode Surface`.
  - `opsx-config-center`: rotate `OpenSpecUI 24 Agent Delivery Inventory` baseline to `2.4.2` and say
    inventory unchanged across 2.4.0-2.4.2.
  - `projection-contract-truth`: repair `Generator Evidence Follows the Admitted CLI` to current 2.4
    line/baseline `2.4.2` and rotate `CLI-Owned Evidence Decoding` samples.
  - `opsx-workflow-ui`: repair fixture-proof requirements to the actual current matrix (pinned 2.4.2
    positive, 2.4.0 floor, 2.3.0 below-admitted boundary, named historical 1.16.1/1.17.0 carry-forward
    controls), rotate positive lines from stale 1.17.0/1.14.1 to 2.4.2, and add the Explore-reference
    fixture proof requirement.
- `AGENTS.md` dated decision + live pin/historical line; changeset
  `.changeset/openspec-cli-242-rotation.md` (`@openspecui/core: patch`, `openspecui: patch`).

## Deliberate keeps (do not rotate)

- `OPENSPEC_CLI_MIN_VERSION`, target/recommended minimums, accepted range and next-series constants
  (window facts).
- `openspec-compat.test.ts` in-window parse samples (`2.4.0`, `2.4.1`, `openspec 2.4.2`,
  `2.4.1-beta.2`) and prerelease classification examples.
- Original request / historical provenance lines that mention 2.4.1 as the previous pin or
  feature-introduction fact, including `references/openspec-2.4.1-report.md`, archived changes, and
  README historical feature statements.
- 2.4.0 floor / 2.3.0 boundary / 1.16.1/1.17.0 historical fixture aliases: they serve retained
  floor/boundary/historical control roles and must not be deleted.
- 2.4.1 mentions in `openspec/changes/archive/**`, `references/openspec-2.4.1-report.md`, changelogs.

## Risks

- A blanket replace would corrupt historical feature claims (2.4.1 introduced `globalSkills` and
  `skillsScope`), compatibility fixtures, and archived reports; therefore file-by-file classification
  and mechanical grep audit after edits.
- Stale living specs (`opsx-workflow-ui`, `projection-contract-truth`) could otherwise be re-read as
  current truth and conflict with new pin proof; S3 explicitly fixes them.
- The fixture matrix has 22 existing v24 suites; focused subset uses substring filters only, never
  quoted globs or `test --`.

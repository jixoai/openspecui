<!--
Orthogonal intents (created 2027-01-01 Asia/Shanghai):
1. Record the new-minor-line-as-new-major rotation v2.4.2 -> v2.5.0 (OpenSpecUI 25).
2. Separate the one consumed contract change (`instructions apply --json` trackingFiles,
   tasks deprecated) and the dependency-driven installer catalog shift (goose/zencoder)
   from CLI-owned behavior that needs executable fixture proof only.
3. Keep the release gate, fixture roles, and human acceptance boundary explicit.

Original request (2027-01-01): "检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。"
-->

# Intake — OpenSpec CLI 2.5.0 (new line, OpenSpecUI 25)

## What the rotation is

`v2.4.2` (`4f28a56a`) -> `v2.5.0` (`7c853de7`): 21 upstream commits, 101 files, +3688 / -2447,
18 `src/` files +837 / -832. `src/index.ts` (command surface) is byte-identical; `docs/agent-contract.md`
changes one line: `instructions apply --json` gains `trackingFiles: string[]` and deprecates the parsed
`tasks` list (still returned unchanged until the next major, #2487). Eight workflow skill templates are
shortened and gain `references/` files (19 added, 9 modified; router unchanged). `skills` bumps
`1.10.1 -> 1.11.0` and `ora` `^9.4.1 -> ^10.0.0`; the skills 1.11.0 catalog changes `goose` and
`zencoder` to universal shared-delivery facts. Evidence: `references/openspec-2.5.0-report.md`.

## Admission decision

New OpenSpecUI **25** single-series window: `>=2.5.0 <2.6.0`. Floor `2.5.0` (only release of the line
so far), next-series boundary `2.6.0`, tag pattern `v2.5.*`, target/supported series `['2.5']`.
All CLI `<2.5.0` (whole 1.x history + 2.0-2.4), prereleases, and `>=2.6.0` stay blocked by default.
OpenSpecUI 24 remains the historical released line; `2.4.0`/`2.4.2` are below the new floor.

## Obligations

1. **Window & identity** (serial): rotate `openspec-compat.ts` constants + comments, mirrored series
   constants (`scripts/diagnose-cli-runner.mjs`, `scripts/setup-example.ts`), `openspec-compat.test.ts`,
   mirror test, `settings.tsx` line comment.
2. **Agent registry & generator baseline**: series `'2.5'`, provenance union adds `'2.4'`,
   `parseOpenSpecCliSeries` admits stable `2.5.x` and rejects everything else; `PINNED_AGENT_GENERATOR_VERSION
= '2.5.0'`; cleanup fallback label `OpenSpec 2.5 Agent delivery`; tests updated.
3. **Installer catalog physical facts**: rotate `scripts/capture-installer-catalog.mjs` to `skills@1.11.0`,
   regenerate `packages/core/src/installer-catalog-tools.ts` (goose/zencoder rows: `.agents`, universal,
   shared-global; goose keeps dedicated `.config/goose/skills` global folder). Pin with assertions
   (and fix the generator's catalog comment/header truth).
4. **Apply `trackingFiles` typed contract**: add required `trackingFiles: string[]` to
   `CliApplyInstructionsSuccessSchema` (2.5 always emits it; absent on 2.4.2 -> decode fails on old
   payloads? No: adding required member would break 2.4.2 payloads only if they are decoded through the
   v25 schema; the v25 line only admits 2.5.x, so required is truthful for the admitted line; fixtures
   for non-admitted decode stay as negative controls). Add `trackingFiles` to `ApplyInstructionsInputSchema`
   and `ApplyInstructionsProjectionSchema` (explicit objects strip unknown keys), preserve in the
   kernel's explicit rebuild, and export types. Keep `tasks` required and read verbatim under the
   deprecation window; do not remove it. UI: no required visual change; trackingFiles is evidence typed
   data — decide whether to render (if rendered, keep it non-gating and test it).
5. **Fixture matrix rotation**: current 23 `official-cli-v24-*` suites become `official-cli-v25-*` with
   `openspec-cli-25` positive; `official-cli-v24-boundary-fixtures.test.ts` replaces v23 boundary
   (identity 2.4.2, unsupported under v25 gate, 2.5-only members absent); retire the v23 helper
   (`official-cli-v23-fixtures.ts`) and `openspec-cli-2`, retire `openspec-cli-240` + floor runner/tests
   (no reader after rotation; 2.4.0 below admitted floor). Add new fixtures per report P2:
   `trackingFiles` branches, eight-skill reference delivery, preset_unreadable/config placement, goose/
   zencoder shared-delivery facts. Rotate all server/web fixture versions and pin guards to 2.5.0 /
   `7c853de7...`; update every tsconfig lane.
6. **Truth surfaces**: AGENTS.md dated architecture decision + live pin; CLAUDE.md current-report pointer;
   README.md/README-zh.md version table + upgrade `@2.5`; packages/cli/README.md synced to v25/25.x;
   four living-spec delta files; changeset major for `@openspecui/core` and `openspecui`; mechanical
   full-repo grep audit for old/new literals.

## Non-goals

- No new command/flag surface (`src/index.ts` byte-identical). No standalone `install.sh` work.
- No hand-written Agent artifacts; OpenSpecUI never writes skill references or presets, and its own Project Binding/Active Root editors only patch their declared config fields (`store`/`references`, `schema`/`context`/`rules`/`operations`).
- No production projection change for CLI-owned preset/config edit behaviors; fixture evidence only.
- `tasks` stays returned and typed; its removal belongs to the next major upstream.
- Owner visual acceptance only if a production UI change lands (not planned).

## Open questions / risks to investigate before implementation

- Does adding required `trackingFiles` to the CLI success schema break any non-`official-cli` unit test fixture / server fixture that feeds a hand-authored payload without it? Search and classify before choosing required vs optional.
- Should the v25 `ApplyInstructions` projection expose `trackingFiles` only in Core/Server or also show it in Change Detail (e.g., beside tracking-unavailable evidence)? If no UI, document evidence-only decision and test type-level preservation.
- Existing `official-cli-v24-*` assertions that measure specific path rows/word counts will change on 2.5.0 (eight skill reference files, update plan rows). Re-measure, don't assume.
- `goose` global facts: `goose.globalSkillsDir` stays `.config/goose/skills` even though universal: confirm `deliversToSharedGlobal` true and dedicated folder coexistence is truthful (upstream global-skills dirs map includes goose's dedicated folder? Probe showed 2.5.0 project scope no own folder; global scope wrote shared only, no `~/.goose` dir. The generated row `globalSkillsDir: '.config/goose/skills'` comes from `homeRelative(agent.globalSkillsDir)` in `installerFacts`, while `deliversToSharedGlobal: true` resolves shared root. Confirm the local `resolveToolSkillsScope` prefers shared-global, and whether dedicated folder fact is dead/misleading for goose.)

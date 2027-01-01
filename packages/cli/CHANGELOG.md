# openspecui

## 25.0.0

### Major Changes

- f849251: Open OpenSpecUI 25 for OpenSpec CLI `>=2.5.0 <2.6.0` (single-series window). The 2.5 contract adds required `trackingFiles: string[]` on `instructions apply --json` and deprecates `tasks` (still returned unchanged until the next major); the CLI contract and Apply projection carry it as typed evidence while apply state/progress gating is unchanged. The Agent registry rotates to series `'2.5'` with `'2.4'` in the provenance union, generator staleness moves to `2.5.0`, and the installer catalog regenerates from `skills@1.11.0` (goose and zencoder become universal shared-delivery tools; 87-entry inventory unchanged). Skill templates split guidance into `references/` for all eight workflow skills: default core installs 7 skills / 19 reference files and a custom all-workflow profile installs 13 skills / 24. Pinned fixtures prove `preset_unreadable`, CRLF-preserving config edits, Explore's new `references` digest, custom-profile restore plans, and goose/zencoder shared delivery. Fixture roles rotate to `openspec-cli-25` (2.5.0) positive and `openspec-cli-24` (2.4.2) below-admitted boundary, retiring `openspec-cli-2`/`openspec-cli-240`; current-pin truth surfaces, typecheck lanes, server/web fixture samples, and READMEs rotate together.

## 24.0.3

### Patch Changes

- a4d9be8: Adopt the stable `@ui-sdk/react` `ToggleGroup` and `Toggle` primitives at `0.1.0-beta.26` for the shared single-select `ButtonGroup`. The group now exposes a named `role="group"` with one roving tab stop and arrow-key focus while preserving native toggle buttons with `aria-pressed`, existing tone/presentation visuals, icon-only names, and per-option Tooltips. All call sites provide an accessible group label; active re-clicks no longer re-emit `onChange`, and disabled options use `aria-disabled` while remaining arrow-focusable and inert.
- cae3ecc: Rotate the pinned OpenSpec CLI to 2.4.2 inside the unchanged `>=2.4.0 <2.5.0` v24 window (7 upstream commits; command surface and Agent contract byte-identical, so no production projection logic or decoder change). The generator staleness baseline moves to `2.4.2`, and the default cleanup `replacementLabel` fallback rotates from `OpenSpec 1.15 Agent delivery` to `OpenSpec 2.4 Agent delivery` (asserted in tests). The pinned fixture matrix now also proves the 2.4.2 Explore skill reference delivery: project and global `init` write `references/create-change.md` and `references/project-recovery.md` beside `openspec-explore/SKILL.md` with `metadata.references`, missing references appear as `add` rows in the update dry-run plan on the matching scope, a settled update restores them, and the 2.4.0 floor lacks the files. The catalog capture script follows the pinned `skills@1.10.1` dependency (catalog output unchanged), and current-pin truth surfaces, fixture samples, typecheck lanes, and stale line comments rotate together.

## 24.0.2

### Patch Changes

- 3c8e115: Adopt the `@ui-sdk/core` and `@ui-sdk/react` `Switch` primitive at `0.1.0-beta.26` for the shared settings and command-option control. Switch now delegates native form participation, required validation, read-only/disabled state, and Space/pointer/label keyboard semantics to the SDK while preserving the existing button/thumb styling, controlled callbacks, ids, and consumer state ownership. Rotate the Web SDK pins from `0.1.0-beta.25` to `0.1.0-beta.26`. Visible behavior changes: pressing Enter now submits the enclosing form without toggling (Space, click, and label activation toggle); unchecked named switches submit nothing through the native hidden checkbox.

## 24.0.1

### Patch Changes

- 9b4bc35: Adopt the @ui-sdk/core and @ui-sdk/react Tabs primitive for the shared Web/App tab widget while preserving existing route, Terminal, and Workspace behavior. Shared tabs now expose tablist/tab/tabpanel semantics, linked panels, and manual roving keyboard focus (Arrow/Home/End move focus without selecting; Enter/Space and pointer activation select), while keeping close and tab-local actions as independently reachable siblings, drag reorder, persistent/opt-out panel lifetimes, selection-indicator geometry, bounded horizontal scrolling, Terminal palette styling, and existing callbacks/handles. Raise Web's @types/react resolution to satisfy the SDK peer floor.

## 24.0.0

### Major Changes

- 53680e0: OpenSpecUI 24: adapt to OpenSpec CLI 2.4.x as a new single-series line (`>=2.4.0 <2.5.0`). The major
  encodes the admitted CLI major+minor (`1.7 -> 7`, `1.13 -> 13`, `1.17 -> 17`, `2.3 -> 23`, `2.4 -> 24`),
  following every prior release line. Everything below the floor — the whole 1.x history and the 2.0–2.3
  lines — plus `>=2.5.0` and every prerelease are blocked by default.

  The floor stays at `2.4.0` rather than the pinned `2.4.1`, following the `1.16.0`/`1.16.1` precedent, but
  **2.4.0 is not a subset of 2.4.1** and the difference is recorded rather than smoothed over:
  - In **2.4.0**: `UpdatePlan.asks`, the `preset` metadata form (`schema` or `preset` required), the
    `store: { id, checkout }` pointer, lifecycle `presets`, and `root.binding`.
  - In **2.4.1 only**: `UpdatePlan.globalSkills` with per-file `edit` classification (and its
    `GlobalSkillChange` machinery), plus `init --scope project` persisting `skillsScope: project`.
    An absent `globalSkills` on a 2.4.0 session is therefore _unobserved_, never "no machine-wide write".

  Six consumed contracts are repaired rather than rotated:
  1. `update --dry-run --json` gains a **required** `asks` (2.4 always emits it) and an optional
     `globalSkills` object. The Config Agents preview renders both as evidence and neither gates the real
     update/repair command.
  2. `.openspec.yaml` may declare `preset:` instead of `schema:`. A preset-only document stops being an
     "unusable metadata" defect, and a preset's schema — which `openspec schemas --json` never enumerates —
     degrades with **distinct** preset evidence instead of the generic unavailable-schema warning.
  3. `store:` reads **and writes** both forms. The write path previously accepted only a bare id, so saving
     any Project Binding edit in a project that declared `{ id, checkout }` silently flattened the
     declaration; the payload, the writer, and the UI draft now carry and preserve the checkout kind.
  4. `preset` rides `status --json`, `instructions apply|archive|create`, per-artifact `instructions`, and
     `new change`, and `root.binding` rides every root output. Our payload rebuilds were explicit object
     literals without those members, so they are now typed optional facts and copied through.
  5. `lifecycle actions --json` gains the per-scope optional `presets`, in both the `hooks` and `--at`
     shapes, with an `error` variant for an unusable preset. Absent stays absent.
  6. `projectKeepsOwnSkills` reads YAML and both `config.yaml`/`config.yml`, matching what upstream writes.

  Read paths now require network for any uncached linked preset (`preparePresetsForRoot` runs for every
  command except `doctor`/`preset`, with a 120 s git budget) and a broken link exits 1 with
  `preset_link_invalid`. That is CLI-owned behavior; OpenSpecUI keeps failing closed and surfaces the CLI's
  own code rather than fabricating an empty list.

  `openspec preset add|update|extract` has no `--json` contract and stays out of scope. `store bind|unbind`
  **does** have one, so its projection is deferred on mutation-authority grounds — not for absence of a
  contract.

  The Agent registry rotates to series `'2.4'` with `'2.3'` joining the provenance union. Upstream's tool
  inventory is unchanged in this range, so the 87 admitted entries carry forward. Generator staleness rotates
  to the `2.4.1` baseline.

  The pinned fixture matrix moves to `openspec-cli-24` (2.4.1) as the positive line, `openspec-cli-23`
  (2.3.0) as the below-admitted boundary, and `openspec-cli-240` (2.4.0) as the line's own floor — the
  executable that proves which members 2.4.0 does _not_ emit. The reference pin guard now asserts the exact
  commit `28818247`; its stale `1cd87c4e` constant had left the flagship gate red.

## 23.0.0

### Major Changes

- 3d2764e: OpenSpecUI 23: adapt to OpenSpec CLI 2.3.x as a new single-series line (`>=2.3.0 <2.4.0`). The major encodes
  the admitted CLI major+minor (`1.7 -> 7`, `1.17 -> 17`, `2.3 -> 23`), following every prior release line.
  Everything below the floor — the whole 1.x history and the 2.0–2.2 lines — plus `>=2.4.0` and every prerelease
  are blocked by default.

  Upstream 2.0 is a **declared breaking release** that changes the physical artifact model this product
  projects, so this line rewrites the Agent delivery model rather than rotating constants: skills move from one
  copy per project per tool to one shared copy in `~/.agents/skills/` with per-tool links (plain copies where
  links cannot be made), command files stop being generated entirely, `delivery` retires (still accepted so older
  configs keep working, but it changes nothing), and Amazon Q Developer retires with a `kiro` successor and
  `.amazonq/` cleanup. Separately, 2.1 nearly doubles the inventory: the admitted 2.3.0 tool list is 87 entries
  (49 registry-declared plus 38 supplied by the `skills@1.9.0` installer catalog), against 50 on the 1.17 line.

  `lifecycle` is a new top-level command group with a nested `actions` subcommand: it resolves which named
  in-project actions attach to workflow hooks and answers typed JSON with `invalid_lifecycle_config` /
  `invalid_lifecycle_hook` failures, while `instructions create|apply|archive` gains an optional matching
  `lifecycle` member. Two consumed decoders widen because real 2.3.0 payloads otherwise fail to decode and read
  as "no evidence": `validate --all` gains a `config` item type with a matching summary bucket, and
  `update --dry-run` grows its note-code enum to six values.

  The pinned fixture matrix moves to `@fission-ai/openspec@2.3.0` (`openspec-cli-2`), the retained 1.17.0
  executable becomes the below-admitted boundary, and the reference pin guard now asserts the exact commit
  instead of a `describe` prefix — a v2.3.0 checkout previously satisfied the `v1.17.` prefix, so the flagship gate
  was green across a major boundary. Root `engines.node` moves to `>=22.20.0` to track the pinned package
  (contributor requirement; published packages declare no `engines`).

### Patch Changes

- ed3fec2: Consume the 22.0.0 base version without a release so the pending major changeset
  publishes OpenSpecUI as 23.0.0. The line number encodes the admitted CLI
  major+minor (`2.3 -> 23`), not the next major after 17, so the fixed group needs
  the 22 base the same way the v11 line consumed a 10 base.

## 17.0.0

### Major Changes

- 2ce1600: OpenSpecUI 17: adapt to OpenSpec CLI 1.17.x as a new single-series line (`>=1.17.0 <1.18.0`); the
  previous 1.16 v16 window, every older line, prereleases, and `>=1.18.0` are blocked by default. The
  command surface, the Agent contract, the tool inventory and every consumed JSON envelope are unchanged
  (`src/index.ts`, `docs/agent-contract.md`, `profiles.ts`, `command-generation/`, `cli/index.ts` and
  `config.ts` are byte-identical to 1.16.1), so this line carries **zero production projection changes**:
  it rotates the admission window, the pinned identity, the Agent registry series (now `'1.17'`, with
  `'1.16'` joining the provenance union) and the generator staleness baseline (1.17.0), and adds
  executable proofs for the one behavior that did change. `openspec update` now reconciles generated
  Agent artifacts by release fingerprint: it upgrades from any release since 0.12 in one run, removes only
  unedited generated files, keeps and lists edited ones, never writes outside the project, and prints a
  command-file deprecation notice (commands go away in OpenSpec 2.0). The same reconcile runs on
  `openspec init`, legacy command roots such as `.agent/workflows` now count as configured tools (so
  `update --dry-run --json` plans their migration), and an earlier release's untouched leftovers are swept
  without `--force`. Because 1.17 adds no command, flag
  or JSON member, the below-admitted 1.16.1 boundary is proven behaviorally: with an edited
  `.claude/commands/opsx/apply.md`, switching delivery to skills deletes all six command files on 1.16.1,
  while 1.17.0 keeps and lists the edited one. The pinned fixture matrix moves to
  `@fission-ai/openspec@1.17.0` (`openspec-cli-117`), the retained 1.16.1 executable becomes the
  below-admitted boundary (`openspec-cli-116`), and the 1.15.0 alias retires with its only consumer.

## 16.1.1

### Patch Changes

- b63a48f: Rotate the pinned OpenSpec CLI to 1.16.1 inside the unchanged `>=1.16.0 <1.17.0` v16 window (8 upstream
  commits; command surface and Agent contract byte-identical, so no projection change). The generator
  staleness baseline moves to 1.16.1, and the pinned fixture matrix now proves what the patch changed:
  `validate` reports an ERROR — so plain validation already fails, not only `--strict` — and `archive`
  refuses with the typed `archive_validation_failed` status when a requirement sits under a header that
  reads as a delta operation but is not one (`## Add Requirements`, `## DEPRECATED Requirements`,
  `## Requirements`), while the same block under prose stays a WARNING and the retained 1.15.0 boundary
  reports it as a WARNING without failing. ATX closing `#` runs are now accepted on **section** headings
  (`## Requirements ##`, `## ADDED Requirements ##`), so such a delta applies on archive, and the orphan
  scan masks HTML comments so a commented-out declaration is no longer reported; requirement-name
  normalization was already present and stays carried-forward evidence.

## 16.1.0

## 16.0.0

### Major Changes

- 000df1a: OpenSpecUI 16: adapt to OpenSpec CLI 1.16.x as a new single-series line (`>=1.16.0 <1.17.0`); the previous 1.15 v15 window, prereleases, `>=1.17.0`, and unparseable versions are blocked by default. The command surface is byte-identical (no new command, flag, or capability; `AI_TOOLS` and the command-generation adapters are untouched), so this line carries **zero production projection changes** and is a window rotation plus two new executable proofs. `validate` now answers a bare `{ status: [...] }` envelope at a non-zero exit when `openspec/config.yaml` cannot be read (`unreadable_config`) or is not valid YAML (`unparseable_config`), for item scope, bulk scope and the findings transport alike — the existing validate unions already decode it, so the envelope renders as verbatim evidence while a healthy project keeps the unchanged report and findings shapes. A counted scenario that has a body but no WHEN/GIVEN or no THEN step is now a WARNING inside the existing finding shape, in change deltas and in main specs, that only `--strict` fails on. The Agent delivery registry rotates to the 1.16 series as a constants-only change (upstream added no tools; `'1.15'` joins the provenance union) and the pinned generator baseline moves to 1.16.0 with series-aware staleness. The pinned executable fixture matrix rotates to `@fission-ai/openspec@1.16.0`, the retained 1.15.0 executable proves below-admitted boundary rejections through the project-config failure discriminator, and the 1.14.3 alias retires. Note for npm consumers: the upstream package now requires Node.js `>=22.12.0` (the standalone binary does not use Node); the repository root declares the same floor for contributors and fixtures.

### Patch Changes

- 3d17560: Repair four static-export defects from #319. Content containing `$'`, `` $` ``, `$&` or `$$` no longer corrupts an exported page: the template insertion step now passes replacer functions instead of replacement strings, so the bootstrap JSON is preserved byte-for-byte, and a template that loses a placeholder fails loudly instead of silently dropping content. `--base-path` now reaches emitted references — template attributes, rendered markup and Vite-emitted chunks/fonts — where previously only the router saw it; the rewrite is bounded so snapshot text that merely mentions an asset path is untouched. The SSG CLI loads its server entry through a `file:` URL, so Windows drive-letter paths no longer fail in the ESM loader. Client navigation normalizes a rendered link's href before navigating, so a sub-path deployment no longer doubles the base path (`/docs/docs/specs`).

## 15.1.0

### Minor Changes

- 5acd589: Land the deferred OpenSpec 1.15 dry-run preview (B1 of the 15.0.0 line): `update --dry-run --json` becomes the `updateDryRun` capability with the typed `UpdatePlan` contract (three keys always arrays, closed action/note enums, no rename action, per-tool failures as plan data beside exit 0, failed-command envelope `status[]`/`update_error` at exit 1), projected through a gated executor method, an `agentIntegrations.updatePlanPreview` read transport, and a Config Agents Update/Repair plan preview that renders raw rows with wrapped paths, notes by code, and inline would-fail rows — never gating the real mutation. The stale v9-era `check-openspec-reference` gate is repaired to the v1.15 assertion in the same delivery.

## 15.0.0

### Major Changes

- 5b850a2: OpenSpecUI 15: adapt to OpenSpec CLI 1.15.x as a new single-series line (`>=1.15.0 <1.16.0`); the previous 1.14 v14 window, prereleases, `>=1.16.0`, and unparseable versions are blocked by default. The line's one hard contract break: the `openspec version --json` `install.scope` closed enum gains `'standalone'` beside the four historical values, so a standalone binary install no longer fails the whole envelope decode. The new `update --dry-run`/`--json` surfaces and the `openspec install` command stay CLI-owned this release — standalone CLI installs are installed and upgraded with `openspec install`, the standalone upgrade command that reinstalls the binary in place (`openspec update` remains the project instruction-file updater; never switch an install to a different method on your own). The Agent delivery registry rotates to the 1.15 series with every 1.14 physical fact carried forward (upstream ships no new or removed tools this line), and the pinned generator baseline moves to 1.15.0 with series-aware staleness. The pinned executable fixture matrix rotates to `@fission-ai/openspec@1.15.0` with the retained 1.14.3 executable proving below-admitted boundary rejections and the 1.15-only surfaces absent, and the reference submodule pin moves to `v1.15.0` (`8e0288df`). Repository README (en/zh) and the npm package README re-scope to the 1.15 release line; the 1.14 line's READMEs are archived as `README-1.14.0.md` / `README-zh-1.14.0.md`.

## 14.0.3

### Patch Changes

- 82e922f: Rotate the pinned OpenSpec CLI fixture to 1.14.3 inside the unchanged v14 window (`>=1.14.0 <1.15.0`): the `openspec-cli-114` npm alias, every pin guard constant, and the reference submodule gitlink move to `v1.14.3` (`c794978f`). Zero production changes — the full executable proof matrix (brace depth, `x-` extension keys, unapplied-content findings, workflow contracts, boundary negatives, cold-start root context) is re-verified green against the 1.14.3 binary with no assertion relaxations. Upstream swapped the artifact-glob engine from `fast-glob` to `tinyglobby` (dropping the `braces` dependency), but the 16-level `assertBraceNesting` depth guard is retained and a new 1024-expansion budget guard is added — both live in the CLI's expansion step that OpenSpecUI never performs, so the recognition mirrors and fixtures keep their exact semantics (recorded as evidence-layer provenance, not behavior). The fixed-group changeset propagates this patch bump to the whole release group (search/translators move with it, per `.changeset/config.json`).

## 14.0.2

### Patch Changes

- 1447940: Rotate the pinned OpenSpec CLI fixture to 1.14.2 inside the unchanged v14 window (`>=1.14.0 <1.15.0`): the `openspec-cli-114` npm alias, every pin guard constant, and the reference submodule gitlink move to `v1.14.2` (`f80d860f`). The 1.14.2 patch facts join the executable proof matrix as pinned fixtures — a well-formed `x-` extension key in `.openspec.yaml` (`x-tracker`) no longer reports as an unknown key in Status/Instructions while a malformed `X-Foo` key keeps the advisory, which now carries the `x-` prefix hint (the verbatim warning strings in the web projection tests are re-captured from the 1.14.2 executable so the captured-from-pinned-CLI claim stays true); a schema artifact pattern nesting brace expansions deeper than 16 levels is rejected through the typed `change_error` envelope before the pattern reaches the braces parser; and delta text outside requirement blocks emits the advisory unapplied-content WARNING (item stays valid) in `validate --report findings`. No production code changes: status warnings and validate findings decode and render as verbatim strings by design, and the brace-depth guard lives entirely in the CLI's expansion step.

## 14.0.1

### Patch Changes

- 7f48484: Rotate the pinned OpenSpec CLI fixture to 1.14.1 inside the unchanged v14 window (`>=1.14.0 <1.15.0`): every pin guard (reference prepare script, contract regression, cold-start integration, web playwright probe) and the `openspec-cli-114` npm alias move to `v1.14.1` (`87c3595`), which also repairs the submodule gitlink that the 2026-10-02 release commit accidentally reverted to v1.13.0. The 1.14.1 patch facts join the executable proof matrix as two new pinned fixtures — apply `all_done` now reports tracked-task completion and asks for review before archiving (the retired `ready to be archived` phrasing never appears in the payload), and an overlength (>500 characters) requirement description, including ADDED requirements in a change, is a strict-failing WARNING. No production schema or projection changes: the new archive diagnostic code `archive_retirement_cleanup_failed` passes through the existing open-string diagnostic typing as verbatim evidence.

## 14.0.0

### Major Changes

- c6a0b78: OpenSpecUI 14: adapt to OpenSpec CLI 1.14.x as a new single-series line (`>=1.14.0 <1.15.0`); the previous 1.13 v13 window, prereleases, `>=1.15.0`, and unparseable versions are blocked by default. Six 1.14 JSON surfaces are typed end-to-end: the `version` command envelope (no network probing), Apply task `sourcePath`/`line` source locations, per-entry `archived` from `list --archived`/`--all`, `status` advisory warnings (single and batch shapes) preserved verbatim through the kernel projection and rendered on the Change Detail direct plane as a collapsed summary row that never gates actions, `show --type spec --json` requirement/scenario names, and store-backed `allowedEditRoots` two-branch action context. The Agent delivery registry rotates to the 1.14 series with ten new tools — amp and gsd join the shared `.agents` skills root (five-writer arbitration; antigravity stays commands-only) alongside atomcode, codestudio, dsh, easycode, gigacode, grok, veai, warp, and IBM Bob — the pinned generator baseline moves to 1.14.0 with series-aware staleness, and the pinned executable fixture matrix rotates to `@fission-ai/openspec@1.14.0` with the retained 1.13.2 executable proving below-admitted boundary rejections and the 1.14-only members absent.

## 13.0.2

### Patch Changes

- cdc4254: Rotate the pinned OpenSpec CLI fixture to 1.13.2 inside the unchanged v13 window (`>=1.13.0 <1.14.0`), and project the two 1.13.2 contract facts end-to-end: `instructions apply --json` tracking evidence (`taskTrackingConfigured` plus `unavailableTrackingFiles`, absent-when-empty, never gating apply state) now renders as non-gating evidence on the Change Detail status region with glob-tracked aggregation proven against the executed executable, the Kilo Code Agent delivery path rotates to `.kilo/command/opsx-<id>.md` with two-generation legacy cleanup of the old `.kilocode/workflows/` folder, and artifact-glob recognition widens to brace/extglob patterns for dependency-watching parity (wildcard-class task matching stays a documented boundary).

## 13.0.1

### Patch Changes

- f57cc67: Rotate the pinned OpenSpec CLI executable from 1.13.0 to 1.13.1 inside the unchanged v13 window (>=1.13.0 <1.14.0), and project the two 1.13.1 contract additions: change-list namespace directories (`nested` entries plus top-level hygiene `warnings`) are excluded from every actionable change inventory — Changes, Dashboard, search, Store content, and the change-list transports — with the warnings rendered as direct-plane evidence on the Changes page, and the local task-line reading plus toggle write-back now mirror the CLI's widened checkbox semantics (all CommonMark and ordered markers, indented sub-tasks, single-token markers, CRLF tolerance) so Kanban phases, CLI task counts, and divergence evidence stay aligned.

## 13.0.0

### Major Changes

- 67f5533: OpenSpecUI 13: adapt to OpenSpec CLI 1.13.x as a new single-series line (`>=1.13.0 <1.14.0`); the previous 1.12 v12 window, prereleases, `>=1.14.0`, and unparseable versions are blocked by default. Apply Instructions now project the CLI-owned `missingPrerequisites` (build-order closure of unread artifacts, present even in the ready state) and `warnings` (the no-delta-specs advisory that predicts a `validate` failure) end-to-end: typed CLI contract, Core input/projection schemas, Server transport, and a direct-plane Change Detail presentation with readable build-order evidence and graceful degradation. The Agent delivery registry rotates its series to '1.13' with every 1.12 physical fact carried forward (no new tools upstream; SourceCraft's 1.12 introduction stays a provenance fact), the pinned generator baseline moves to 1.13.0 with series-aware staleness (1.12.x-generated artifacts read stale), and the pinned executable fixture matrix rotates to the published `@fission-ai/openspec@1.13.0` with the retained 1.12.0 executable proving below-admitted boundary rejections.

## 12.0.0

### Major Changes

- d272b1f: OpenSpecUI 12: adapt the OpenSpec CLI 1.12 line.
  - Compatibility window: OpenSpec CLI `>=1.12.0 <1.13.0` (single-series; stable 1.12.x current and
    recommended). CLI `1.10.x`/`1.11.x` (the OpenSpecUI 11 window) and older lines are blocked by default;
    prereleases and `>=1.13.0` remain blocked.
  - `validate --report findings` is a new capability-gated typed contract and validation evidence surface:
    findings-only items with preserved full-run totals and exit codes; `invalid_validation_report_request`
    request errors flow through the shared diagnostic envelope.
  - Merge-conflict advisory findings (`Archive would refuse this delta` / `Could not check archive merge
conflicts`) render as a first-class informational (INFO) class without changing validity evidence.
  - Agent delivery adds SourceCraft Code Assistant (`.codeassistant`, natural-language skill references,
    commands at `.codeassistant/commands/opsx-<id>.md`, no IDE restart, no migration) for 1.12 sessions;
    generator staleness rotates to the 1.12.0 baseline.
  - Pinned executable fixtures: `openspec-cli-112` proves the new contracts; the retained
    `openspec-cli-111` proves capability-boundary rejections.

## 11.1.0

### Minor Changes

- 97aca09: Expose spec-scope validation on the Specifications surfaces: a shared
  read-only evidence component at the all-specs header and the owned-spec
  detail header, with typed transport and report schemas, contract-drift
  and static degradation, making spec-level findings such as the 1.11
  Purpose-placeholder warning reachable in the UI.

## 11.0.0

### Major Changes

- 56e20c8: OpenSpecUI 11 adapts OpenSpec CLI 1.10 and 1.11 in one release line: stable `>=1.10.0 <1.12.0` is admitted with the 1.11 line current and recommended and the 1.10 line supported non-current, while CLI `<1.10.0` (including 1.9.x and older), every prerelease, `>=1.12.0`, and unparseable versions stay blocked by default behind the session-scoped version-bypass dialog. 1.11 sessions load the full change status list through one `openspec status --all --json` spawn behind a capability gate — 1.10 keeps the serial per-change path — with partial-failure batches preserved as per-change diagnostics instead of failing the whole status projection. Change Detail MODIFIED deltas render the CLI's own `openspec show --diff` unified diff body and exact upstream warnings as separate evidence without recomputing or backfilling the local delta projection, `openspec init --language` passes through on both admitted lines, and validate surfaces the Purpose-placeholder warning class. The Agent delivery registry is rebuilt from the pinned 1.11 inventory: Zed joins from 1.10 (skills-only at `.agents/skills`, shared-root owner candidate), Antigravity declares `.agents` current with `.agent` legacy/migration evidence from 1.11 only while 1.10 keeps `.agent` current, opencode command templates carry the `**Provided arguments**` passthrough, and per-tool IDE-restart guidance follows actually written artifacts. Pinned 1.10.0/1.11.0 executable fixtures prove every accepted contract plus both capability-boundary rejections, and the references/openspec pin advances to verified v1.11.

  The 10.0.0 base version is consumed without a release so this major changeset publishes as OpenSpecUI 11.0.0: the v11 line deliberately skips a separate 1.10-only OpenSpecUI 10 release while still taking on every 1.10 protocol obligation.

### Minor Changes

- de39f9c: Present the Change Detail Evidence tab as a container-responsive list-detail workspace:
  evidence rows in the decision-plane layer order with fact-derived status chips, a detail
  pane that owns the tab's reading surface, and a crowded drill with a back affordance that
  keeps settled evidence mounted — replacing the stacked full-width accordions. Evidence
  semantics, CLI provenance, and typed degradation are unchanged.

### Patch Changes

- 4cc5289: Consume the 10.0.0 base version without a release so the pending major
  changeset publishes OpenSpecUI as 11.0.0 (the v11 line skips a separate
  10.x release, the same base-consumption the v9 release performed).

## 9.0.3

### Patch Changes

- 12b6a0e: Fix the Windows "No available OpenSpec CLI runner." failure with a global npm OpenSpec CLI (issue #258): resolve modern npm `cmd-shim` output (`SET dp0=%~dp0` + `"%dp0%\...\bin\openspec.js"`) onto `node.exe + entry` under hardened containment (real file inside the shim directory or its `node_modules/.bin` parent; drive-letter, UNC, NUL, and unexpanded-variable tokens rejected), mirror the same extraction in the release smoke/diagnostic scripts, pin the npx/bunx/deno/pnpm/yarn auto-fallback runners and the Settings global install action to the supported CLI series instead of an out-of-range `@latest`, and probe the global CLI through the spawn-safe boundary so resolved `.cmd` shims execute instead of failing EINVAL.
- fa7b304: Stabilize the Windows CI gate: serialize Win32 process-table reads behind a single in-flight guard, isolate process-topology tests in a dedicated vitest project with `fileParallelism:false` + single worker, add bounded EBUSY backoff to the installed-CLI smoke cleanup, stop swallowing teardown errors in the Server suite, and close the worktree child runtime lifecycle registry (close-during-launch ownership, late-ready rejection, watcher propagation, endpoint truth for worker transport).

## 9.0.2

### Patch Changes

- a9db235: Restore CLI-owned Apply progress on Dashboard, Change List, and ReadonlyKanban, including first-frame `Applying` state and `completed/total` evidence without falling back to tracked task arithmetic. Keep the Windows installed-CLI smoke aligned with the workspace package version so future patch releases do not retain a stale `9.0.0` assertion.

## 9.0.1

### Patch Changes

- dc854a8: Preserve typed CLI contract-error evidence when static Schema export fails.

## 9.0.0

### Major Changes

- dfd04b8: OpenSpecUI 9 adapts OpenSpec CLI 1.8 and 1.9 in one release line: stable `>=1.8.0 <1.10.0` is admitted with the 1.9 line current and recommended and the 1.8 line supported non-current, while CLI `<1.8.0`, every prerelease, `>=1.10.0`, and unparseable versions stay blocked. Workflow Status projects the explicit `isPlanningComplete` planning fact and keeps `instructions apply` progress authoritative even when the actionable task list omits blank-description or indented checkboxes; `schemas --json` decodes as a success-array or selected-Root failure sum type so root-resolution failures keep their diagnostics instead of becoming an empty catalog; `validate --archived --json` is available as typed CLI evidence without repair or automatic archive. The Agent delivery registry is rebuilt from the official 1.9 inventory — Command Code, MiniMax Code user-global skills, Rovo Dev CLI, the available Shared `.agents` skills target, Codex at `.agents` with `.codex` as legacy migration evidence, and declared IDE restart requirements — with user-global roots observed but never cleaned or migrated locally. Pinned 1.8.0/1.9.0 executable fixtures prove every accepted contract, and the references/openspec pin moves to verified v1.9.0.

  The 8.0.0 base version is consumed without a release so this major changeset publishes as OpenSpecUI 9.0.0: the v9 line deliberately skips a separate 1.8-only OpenSpecUI 8 release while still taking on every 1.8 protocol obligation.

## 7.0.2

### Patch Changes

- 48b6983: Make source development, CLI asset projection, release automation, and on-demand runtime package probes work on Windows; isolate explicit daemon homes with independent named pipes; and allow bounded source daemon cold starts to settle.
- f09e062: Hide Windows child-process console windows across daemon execution. `spawnSafe` now defaults to `windowsHide: true` (explicit caller opt-out preserved), Git/runner-probe/export/worktree/translation subprocesses set it explicitly, and the daemon opens external URLs through a hidden detached `explorer.exe` instead of the `open` package's visible PowerShell, so a console-less App daemon no longer flashes a cmd window per executed command.

## 7.0.1

## 7.0.0

### Major Changes

- da5d080: Require OpenSpec CLI 1.7 for OpenSpecUI 7 and add the complete Agent delivery protocol, including the official registry, physical readiness and migration evidence, a live Config-owned Agent Integrations workbench, and a read-only Settings summary.

### Minor Changes

- da5d080: Strengthen App dark-mode support and fix Windows overlay window controls. Add a theme toggle to the titlebar and an Appearance section in Settings (light/dark/system), apply the dark logo variant in the sidebar, render a translucent frosted titlebar backed by the native semantic-blur window material, and enable the self-drawn overlay titlebar on Windows so it matches macOS instead of keeping the native frame.
- da5d080: Sync the App theme preference to embedded Workspace windows. The App is the single theme master: when its theme changes, every open Workspace iframe is force-synced via postMessage, new child windows inherit the theme on first load via postMessage, and child-side theme changes never echo back. The iframe URL stays stable so theme changes never reload the iframe. The App-pushed theme takes priority over backend config.theme so reconnection cannot revert it.
- da5d080: Replace the single-source generated App icon with hand-designed light/dark variant assets. Darwin and Windows now project two AppIcon entries (`variant: ['default','light']` plus `variant: 'dark'`) from committed `resources/app-icon/`, generated from the designed 1024² PNGs via `scripts/build-native-icons.ts`. Windows uses the light variant. Linux keeps the implicit default PNG sizes.

## 6.2.1

### Patch Changes

- 6b04387: Extract the `ctranslate2` native package from this monorepo into its own repo (Gaubee/ctranslate2). Remove `packages/ct2-engine`, its NAPI release matrix, and the native build jobs from `release.yml` (expected release time drops from ~14 min to ~8 min). The three consumers (`openspecui`, `@openspecui/server`, `@openspecui/local-ct2-translator`) now resolve `ctranslate2` from the npm registry at `^1.0.0` instead of `workspace:*`. The npm name is unchanged, so adapter imports and runtime admission strings need no edits.

## 6.2.0

### Minor Changes

- cbf7153: Replace the serve `[Y/n]` prompt with an interactive Direct Web / App Radio that remembers the chosen default in `~/.openspecui/settings.json`. Non-interactive sessions with no remembered preference now fall back to Direct Web and print a one-time hint explaining how to set a default with `--app` / `--web` or an interactive selection.

## 6.1.0

### Minor Changes

- 4755386: Reshape the App information architecture around Workspaces and Stores.
  - Workspaces becomes a path-first project launcher: fixed Home (Favorites +
    path-input + Recent + Task Manager), daemon-managed directory launch with
    canonical-path dedupe / exact Stop / restart restoration, direct favorite
    secondary navigation, Health + WebSocket verified Running evidence, and
    path-first labels (GitHub org/repo or folder basename + branch subtitle).
    Favorites and Recent are persisted by the user-level daemon and converge
    across App windows through invalidation Push followed by snapshot Pull.
  - Stores becomes the only other primary domain: Environment-scoped Store
    index with composite-identity Detail, demand-driven readonly Store-content
    (Specs/active Changes) Projection Work, and explicit Environment selection
    replacing backend-URL Store targeting.
  - App IA reset: retires the Connections, Environment, Store Manager
    (Inspector/Inventory/Context Matrix) routes and the backend selector without
    compatibility redirects. Candidate/open Workspace state is separated; an
    unchanged daemon snapshot no longer reopens a user-closed Workspace.
  - App distribution reset: retires PWA install prompts, manifest and icon
    assets, service-worker cache/update ownership, PWA launch roles, and PWA
    overlay chrome. Browser Web and OpenTray remain the supported App hosts; the
    sidebar brand now uses the canonical App logo.

- 752addc: Add the local App daemon, OpenTray native presentation, Browser Web mode, and persistent multi-project Workspaces.

### Patch Changes

- 701bfe8: Default buffered OpenSpec commands to Worker execution, fall back to process only when the importable CLI JavaScript module is absent, publish the daemon-owned execution mode, and expose requested, effective, module, fallback, and lifecycle evidence through OpenTelemetry.
- ff2218a: Classify observation refresh procedures as readonly queries, preserve one absolute Dashboard auto-refresh deadline across visibility changes, keep Dashboard manual refresh independent from background Git work, stabilize Dashboard regional Pending geometry with fixed Historical Trends and independently scrolling compact Kanban lanes, curate the default Git activity window to five meaningful current-worktree rows, compute summary-only data for visible Other Worktrees, skip detached or unavailable hidden Git detail, propagate cancellation into Git subprocesses, and trace Projection Work queue admission separately from leaf execution. Also trace Planning-root lock queue/blocker timing with explicit sources and stacks, single-flight same-generation Root cache misses outside short generation-checked write commits, serialize buffered CLI execution at the real `CliExecutor` boundary, submit aggregate Status/Schema/Spec reads lazily, default buffered OpenSpec execution to Worker with process fallback only when its importable JavaScript module is absent, freeze and report daemon-managed execution policy across restart, and separate CLI admission, response, mode-specific process/Worker, and parent event-loop phase evidence without writing late events to ended spans.
- b1bd34f: Keep OpenSpec CLI 1.6.x as the OpenSpecUI 6.1 target line, accept 1.7.x as compatible without upgrade warnings, and block versions below 1.6 or at/above 1.8 by default.
- 77deac2: Add an icon-only collapsed App sidebar with native View Transition mask and scale handoffs.
- a8315e5: Declare CTranslate2 and node-llama-cpp as optional peers instead of install-time dependencies. Local translation runtime admission installs them only when selected.

## 6.0.1

### Patch Changes

- ec5fab4: Fix Windows CLI runner resolution failing with ENOENT on npm-global extension-less shims.

  On Windows, `where openspec` returns the npm-global extension-less Unix shim first, but Node
  `spawn({ shell: false })` cannot execute it, so every CLI probe failed with `ENOENT` and
  OpenSpecUI could not start (#209). Replace `node:child_process` `spawn` with `cross-spawn`, which
  resolves `PATHEXT` (`openspec.cmd`) while keeping `shell:false` and the existing security model.
  Also prefer the `PATHEXT`-matching entry in `where` output so the resolved path is the real
  executable. Fixes #209.

## 6.0.0

### Major Changes

- ccd72af: Migrate Dashboard Summary live delivery to a version-2 data-free invalidation
  and identity/generation-correlated retained/current pull contract, and unify
  Web realtime loading, revalidation, and command-activity presentation.

  The Summary subscription no longer publishes business snapshot payloads. The
  Server issues an opaque identity, work generation, and cause; the Web adapter
  pulls the retained or current Summary and accepts it only when it still matches
  the active wake-up. Fresh browser Documents can render bounded Server-retained
  data as display-only while matching current work converges. Web routes retain
  readable content during revalidation, use stable local skeleton geometry for
  first loads, and preserve command labels while actions are pending. Trends,
  Git, and Changes retain their existing transport contracts.

  Live Project Web now settles protected health admission before importing its
  ordinary transports, while clean static export resolves the hashed SSG server
  entry through Vite's manifest. Authentication rejection becomes an explicit
  terminal document instead of an indefinite loading/retry loop.

  Effective OpenSpec data-home observation now settles initially missing Store,
  Workset, and Schema targets from bounded ancestor creation events without
  introducing generic missing-path polling.

  CLI startup now emits a host-neutral Direct Web or hosted App presentation
  request. The Browser adapter owns private URL materialization today, while a
  future native host can present the same backend intent without impersonating a
  browser opener. Successfully forwarded browser and PWA launch sources retire
  best-effort so the existing App surface can remain foreground.

  Static export now generates a publication-safe Context route from redacted
  snapshot root and Reference-policy metadata, without synthesizing live CLI or
  environment evidence. Shared list skeletons use an explicit physical row
  separator across Web and App loading surfaces. Static document bootstrap data,
  base paths, and titles now cross a context-aware HTML encoding boundary so
  source previews cannot escape into visible or executable document markup.

- 8b81f7d: Target the OpenSpec CLI 1.6.x line with OpenSpecUI 6.x.

  OpenSpecUI keeps the strict major-to-minor version law: OpenSpecUI 6.x targets
  OpenSpec CLI 1.6.x, accepts 1.5.x as the immediately previous legacy-compatible
  line, and rejects older or forward CLI lines by default.
  - Preserve typed CLI JSON, stdout, stderr, diagnostics, resolved root provenance,
    and exit status for workflow, Store, Context, Doctor, validate, and archive
    commands.
  - Complete the 1.6 workflow/tool contract with `update`, the 1.4 `sync` baseline,
    Oh My Pi, and Trae command delivery.
  - Follow strict validate/archive failures without implicit validation bypass or
    synthesized scenario merges.
  - Preserve empty healthy Stores and multiline Requirement bodies according to
    the pinned OpenSpec 1.6 contracts.
  - Add one typed, reactive Root Context contract across Core, Server, and Web for
    launch-project, CLI-selected planning-root, Reference, command-evidence, and
    inherited data-scope facts.
  - Bind project document, OPSX, search, dashboard, and preview services to the
    CLI-selected planning root instead of the launch directory.
  - Preserve one typed workflow target and command-specific Status/Instructions
    evidence through hooks, Server, tRPC, and Web Compose, including explicit
    Store selectors, resolved artifact outputs, action context, References, and
    process diagnostics.
  - Bind Agent prompts to the CLI-selected planning root and raw CLI-resolved
    paths, explicitly prohibit launch-project path reconstruction, and retain the
    same Store selector across OPSX command and direct CLI modes.
  - Replace workflow hook v1 with root-explicit `OnRunWorkflowHookV2`; document
    hooks remain independently versioned at v1 and no workflow compatibility
    alias is retained.
  - Lock root-dependent Compose, Propose, New, Verify, Change, terminal dispatch,
    and Archive actions during Root Context loading, refresh, and failure while
    preserving CLI-owned failed-attempt evidence.
  - Separate OpenSpec configuration contracts into launch-project Project
    Binding, CLI-selected Active Root Config, and Environment Global Config;
    remove the ambiguous project/global config RPC aliases.
  - Add explicit Code and distinct Planning Git repository scopes across status,
    history, detail, patch, refresh, worktree removal, handoff, URLs, and cache
    keys. Repository identity uses canonical worktree top-level and common-dir
    facts, so nested roots in one worktree do not create a false second scope.
  - Require every terminal creation to select Launch Project or current Planning
    Root, resolve absolute cwd only on the backend, preserve cwd identity across
    reconnect/restore, inherit the same backend environment for both targets, and
    reveal a successfully created Agent session in the area that owns Terminal.
  - Bound each PTY WebSocket client's output backlog and reconnect replay without
    terminating the Server-owned process, and coalesce browser output-activity
    projection updates so Agent output cannot starve the backend or React shell.
  - Spawn configured Agents directly from their executable and argument vector,
    and route Unix PTY input through an ordered, byte-bounded asynchronous file
    descriptor writer so canonical-line backpressure cannot starve the Server;
    Windows retains the native ConPTY writer.
  - Stamp Planning terminals with immutable Root generation provenance, keep Launch
    Agent PTYs valid Send targets, and route both through acknowledged,
    Server-revalidated workflow input.
  - Preserve the launch process OpenSpec data scope without project `.env`,
    `StoreRoot`, synthesized registry, registry overlay, or project configuration
    fields that could redirect `XDG_DATA_HOME`.
  - Route Spec, Change, task, archive, entity, artifact, schema, and active-config
    writes through one physical/reactive owner under the selected planning root.
    Reject lexical and observed symlink escapes, write disk before settling
    reactive file/directory state, and return only after subscribed projections
    can observe OpenSpecUI-owned writes.
  - Replace the single-project watcher pool with runtime-environment-owned,
    reference-counted dynamic observation roots. Existing reactive reads rebind
    when matching roots appear, overlapping roots choose the deepest owner, and
    Launch/Planning leases release deterministically during service teardown.
  - Observe the effective inherited OpenSpec data home and emit identity-only
    invalidation generations for Store, Workset, schema, and Context facets;
    affected subscriptions pull fresh CLI projections instead of receiving a
    competing copy of data-home truth.
  - Reconcile registered Store observation roots from successful typed
    `store list --json` results, acquiring, moving, and releasing leases as CLI
    truth changes while preserving the prior observed set on command failure.
  - Map normalized Launch and connected Planning root changes to identity-only
    project/context invalidations through one environment-local index, sharing
    registrations for the same canonical root and releasing them on teardown.
  - Invalidate server-owned OpenSpec mutation facets before buffered or streamed
    terminal/indeterminate outcomes reach clients, while leaving read-only and
    unknown commands free from inferred mutation claims.
  - Expose identity-only runtime invalidation pushes and make Store clients pull
    fresh CLI projections explicitly instead of receiving Store data in push
    frames.
  - Generalize Root Context, Store, Environment Global, OPSX, and Spec projections
    onto one lifecycle-only Push plus typed Pull contract. Retain settled CLI data
    as display-only during replacement, keep failed Work dependencies live for
    automatic recovery, and observe Environment Global config through the exact
    CLI-resolved XDG config path rather than unrelated project/data-home facets.
  - Coalesce duplicate invalidation pushes to each facet's latest generation and
    prevent slower stale Store pulls from replacing newer CLI projections.
  - Remove Store polling from healthy subscriptions and retain one bounded
    backend-owned fallback only for data-home, Store-root, or watcher observation
    gaps.
  - Make reactive runtime teardown idempotent and asynchronous so fallback checks,
    Store/Planning/data-home leases, path subscriptions, and physical watcher
    roots are fully released.
  - Map external registered-Store edits to Store/Context invalidation and prove
    two-client convergence across registry edits, concurrent settlements,
    reconnect, and root disappearance.
  - Replace generic task progress with formal tracked-artifact progress, grouped
    schema-document checklist analytics, and attributed Apply instruction
    progress. Tracked globs follow OpenSpec 1.6 selection/fallback semantics,
    `0/0` remains `no-tasks`, and divergent Apply counts stay visible without
    normalization. Every formal task retains its exact source file and file-local
    checkbox index so guarded mutations update the tracked artifact rather than a
    fixed `tasks.md`. Task writes use reactive file state, immediately refresh
    subscribed projections, and lock the active task control until settlement.
  - Replace bare Spec ids and RPCs with one Core-owned compound identity and
    source-aware Catalog/Document contract. Enumerate every Doctor-declared
    direct Reference through typed per-Store Spec list commands, retain partial
    failure evidence, and keep detail CLI-backed and read-only; routes, search
    records, caches, View Transitions, static providers, and SSG enumeration
    preserve full source identity.
  - Attribute Dashboard planning metrics to the CLI-selected root, expose its
    source, Store, and direct Reference evidence, and keep the Code Git snapshot
    distinct from an optional Planning repository. Workflow completion no longer
    implies archive readiness.
  - Keep the active Change list writable-Planning-root-only and derive its state
    from the full formal tracked-task phase, including an explicit `no-tasks`
    presentation that cannot become workflow or archive completion.
  - Preserve typed CLI Status/Instructions paths, action context, References, and
    explicit Store selection on Change detail. Archive now uses one Server-owned
    Root Context selection for strict validation and archive, retains multiline
    diagnostics, and never starts a synthesized validation-bypass retry. The
    legacy direct filesystem rename endpoint is removed so no public Archive path
    bypasses CLI evidence.
  - Replace generic `cli.execute` / arbitrary-command streaming RPCs with
    dedicated buffered and streamed OpenSpec argv procedures. Both reject Archive
    before `CliExecutor` starts, fixed global installation has its own route, and
    `archiveStrictStream` remains the only public application Archive mutation.
  - Serialize Planning-root replacement around one active service record. Root
    changes and disappearance retire obsolete watcher/invalidation leases,
    Kernel, hooks, Search, Dashboard, and preview state before callers observe a
    completed transition; final backend disposal remains idempotent.
  - Own every streamed CLI child through one settlement-aware handle. Cancellation
    requests SIGTERM, escalates to SIGKILL after a bounded grace period, and keeps
    the Planning-root lease until child close; backend disposal actively cancels
    attached streams and awaits settlement without depending on client detach.
  - Make each Web CLI queue item one exhaustive typed transport that derives its
    logical preview and subscription together, then replaces the preview with the
    backend-emitted effective command instead of accepting caller-authored argv as
    a second display truth.
  - Reject non-canonical filesystem-backed Spec and Change ids through one shared
    Core/Server guard before any read or mutation can escape its entity root.
    Entity-relative file and glob paths use the same boundary before OPSX queries,
    subscriptions, watcher dependencies, previews, or writes touch the filesystem.
  - Default the Spec Catalog to writable Owned entries and place direct
    Referenced Specs in a Store-grouped, visibly read-only sibling view while
    retaining compound routes for duplicate ids.
  - Scope live project Search to Active root by default and expose direct
    Referenced Specs through an explicit sibling scope. Shared engines filter
    source before scoring and limit, while Store-qualified live hits preserve
    compound identity. Current static snapshots remain Owned-only, so static
    Referenced Search is neutral-empty until the explicit 7.x export policy.
  - Make Settings a read-only projection of Root Context and Environment Global
    diagnostics, with launch-project tool detection and initialization state kept
    current through generation-safe reactive subscriptions.

- 39ac6ce: Hosted environment protocol, backend Access Gate, and App Store Manager wiring.

  The backend now issues an opaque stable `envUri` (host identity + effective OpenSpec data home,
  SHA-256 hashed, non-dereferenceable) and a three-fact capability vocabulary
  (`stores.inspect`, `stores.mutate`, `contexts.inspect`) — compatibility facts, never permissions.
  Backend health carries `apiBaseUrl`, `cliVersion`, `envUri`, root summary, `hostedCapabilities`, and
  `accessGateEnabled`. Store mutations are backend-owned
  (`accepted -> running -> succeeded | failed | indeterminate`) with request-id deduplication; V1 has no
  Cancel and no retry.

  An optional whole-backend Access Gate is enabled by `--auth` (generates a 256-bit Bearer credential) or
  `--password` (normalizes an operator secret). When enabled, the gate protects every HTTP, tRPC, PTY
  WebSocket, file, terminal, and notification transport. HTTP uses the Authorization header; PTY WebSocket
  authenticates in its first message; rejected requests get a neutral 401 that never echoes the credential.
  Non-loopback gated deployments require HTTPS/WSS. Absent by default, the unguarded dev workflow is
  unchanged.

  The App Environment Center groups online backends by `envUri` and gates Store views through the
  `stores.inspect` capability; the Store Inspector fetches Inventory/Doctor through the hosted REST
  boundary. Store Manager remains explicitly experimental.

- cdb2cb5: Static export now supports direct OpenSpec References and publication privacy.

  `ExportSnapshot.meta` is root-aware and privacy-safe: it carries `observedAt`,
  `projectName`, CLI-resolved `root` provenance, and `referencePolicy`. The absolute
  `meta.projectDir` is removed. `specs[].identity` is the compound `SpecIdentity`
  union (owned | referenced) so exported referenced Specs keep `(storeId, specId)`
  identity across routes, search, and the static catalog.

  `openspecui export` gains `--references <include|omit>`, required when the planning
  root declares effective References. `include` materializes direct Reference Specs
  through official `list --specs --store --json` / `show --type spec --store --json`
  (complete-or-fail, never transitive); `omit` records an explicit omission state.
  A single publication redaction boundary strips absolute paths, host identity, and
  gates the Git remote behind the explicit include policy.

  Referenced Specs hydrate in the static provider/search/SSG under their compound
  routes (`/specs/referenced/<storeId>/<specId>`), scoped to `referenced-specs`
  search, with an explicit omission error when absent.

## 6.0.0-beta.1

## 6.0.0-beta.0

### Major Changes

- ccd72af: Migrate Dashboard Summary live delivery to a version-2 data-free invalidation
  and identity/generation-correlated retained/current pull contract, and unify
  Web realtime loading, revalidation, and command-activity presentation.

  The Summary subscription no longer publishes business snapshot payloads. The
  Server issues an opaque identity, work generation, and cause; the Web adapter
  pulls the retained or current Summary and accepts it only when it still matches
  the active wake-up. Fresh browser Documents can render bounded Server-retained
  data as display-only while matching current work converges. Web routes retain
  readable content during revalidation, use stable local skeleton geometry for
  first loads, and preserve command labels while actions are pending. Trends,
  Git, and Changes retain their existing transport contracts.

  Live Project Web now settles protected health admission before importing its
  ordinary transports, while clean static export resolves the hashed SSG server
  entry through Vite's manifest. Authentication rejection becomes an explicit
  terminal document instead of an indefinite loading/retry loop.

  Effective OpenSpec data-home observation now settles initially missing Store,
  Workset, and Schema targets from bounded ancestor creation events without
  introducing generic missing-path polling.

  CLI startup now emits a host-neutral Direct Web or hosted App presentation
  request. The Browser adapter owns private URL materialization today, while a
  future native host can present the same backend intent without impersonating a
  browser opener. Successfully forwarded browser and PWA launch sources retire
  best-effort so the existing App surface can remain foreground.

  Static export now generates a publication-safe Context route from redacted
  snapshot root and Reference-policy metadata, without synthesizing live CLI or
  environment evidence. Shared list skeletons use an explicit physical row
  separator across Web and App loading surfaces. Static document bootstrap data,
  base paths, and titles now cross a context-aware HTML encoding boundary so
  source previews cannot escape into visible or executable document markup.

- 8b81f7d: Target the OpenSpec CLI 1.6.x line with OpenSpecUI 6.x.

  OpenSpecUI keeps the strict major-to-minor version law: OpenSpecUI 6.x targets
  OpenSpec CLI 1.6.x, accepts 1.5.x as the immediately previous legacy-compatible
  line, and rejects older or forward CLI lines by default.
  - Preserve typed CLI JSON, stdout, stderr, diagnostics, resolved root provenance,
    and exit status for workflow, Store, Context, Doctor, validate, and archive
    commands.
  - Complete the 1.6 workflow/tool contract with `update`, the 1.4 `sync` baseline,
    Oh My Pi, and Trae command delivery.
  - Follow strict validate/archive failures without implicit validation bypass or
    synthesized scenario merges.
  - Preserve empty healthy Stores and multiline Requirement bodies according to
    the pinned OpenSpec 1.6 contracts.
  - Add one typed, reactive Root Context contract across Core, Server, and Web for
    launch-project, CLI-selected planning-root, Reference, command-evidence, and
    inherited data-scope facts.
  - Bind project document, OPSX, search, dashboard, and preview services to the
    CLI-selected planning root instead of the launch directory.
  - Preserve one typed workflow target and command-specific Status/Instructions
    evidence through hooks, Server, tRPC, and Web Compose, including explicit
    Store selectors, resolved artifact outputs, action context, References, and
    process diagnostics.
  - Bind Agent prompts to the CLI-selected planning root and raw CLI-resolved
    paths, explicitly prohibit launch-project path reconstruction, and retain the
    same Store selector across OPSX command and direct CLI modes.
  - Replace workflow hook v1 with root-explicit `OnRunWorkflowHookV2`; document
    hooks remain independently versioned at v1 and no workflow compatibility
    alias is retained.
  - Lock root-dependent Compose, Propose, New, Verify, Change, terminal dispatch,
    and Archive actions during Root Context loading, refresh, and failure while
    preserving CLI-owned failed-attempt evidence.
  - Separate OpenSpec configuration contracts into launch-project Project
    Binding, CLI-selected Active Root Config, and Environment Global Config;
    remove the ambiguous project/global config RPC aliases.
  - Add explicit Code and distinct Planning Git repository scopes across status,
    history, detail, patch, refresh, worktree removal, handoff, URLs, and cache
    keys. Repository identity uses canonical worktree top-level and common-dir
    facts, so nested roots in one worktree do not create a false second scope.
  - Require every terminal creation to select Launch Project or current Planning
    Root, resolve absolute cwd only on the backend, preserve cwd identity across
    reconnect/restore, inherit the same backend environment for both targets, and
    reveal a successfully created Agent session in the area that owns Terminal.
  - Bound each PTY WebSocket client's output backlog and reconnect replay without
    terminating the Server-owned process, and coalesce browser output-activity
    projection updates so Agent output cannot starve the backend or React shell.
  - Spawn configured Agents directly from their executable and argument vector,
    and route Unix PTY input through an ordered, byte-bounded asynchronous file
    descriptor writer so canonical-line backpressure cannot starve the Server;
    Windows retains the native ConPTY writer.
  - Stamp Planning terminals with immutable Root generation provenance, keep Launch
    Agent PTYs valid Send targets, and route both through acknowledged,
    Server-revalidated workflow input.
  - Preserve the launch process OpenSpec data scope without project `.env`,
    `StoreRoot`, synthesized registry, registry overlay, or project configuration
    fields that could redirect `XDG_DATA_HOME`.
  - Route Spec, Change, task, archive, entity, artifact, schema, and active-config
    writes through one physical/reactive owner under the selected planning root.
    Reject lexical and observed symlink escapes, write disk before settling
    reactive file/directory state, and return only after subscribed projections
    can observe OpenSpecUI-owned writes.
  - Replace the single-project watcher pool with runtime-environment-owned,
    reference-counted dynamic observation roots. Existing reactive reads rebind
    when matching roots appear, overlapping roots choose the deepest owner, and
    Launch/Planning leases release deterministically during service teardown.
  - Observe the effective inherited OpenSpec data home and emit identity-only
    invalidation generations for Store, Workset, schema, and Context facets;
    affected subscriptions pull fresh CLI projections instead of receiving a
    competing copy of data-home truth.
  - Reconcile registered Store observation roots from successful typed
    `store list --json` results, acquiring, moving, and releasing leases as CLI
    truth changes while preserving the prior observed set on command failure.
  - Map normalized Launch and connected Planning root changes to identity-only
    project/context invalidations through one environment-local index, sharing
    registrations for the same canonical root and releasing them on teardown.
  - Invalidate server-owned OpenSpec mutation facets before buffered or streamed
    terminal/indeterminate outcomes reach clients, while leaving read-only and
    unknown commands free from inferred mutation claims.
  - Expose identity-only runtime invalidation pushes and make Store clients pull
    fresh CLI projections explicitly instead of receiving Store data in push
    frames.
  - Generalize Root Context, Store, Environment Global, OPSX, and Spec projections
    onto one lifecycle-only Push plus typed Pull contract. Retain settled CLI data
    as display-only during replacement, keep failed Work dependencies live for
    automatic recovery, and observe Environment Global config through the exact
    CLI-resolved XDG config path rather than unrelated project/data-home facets.
  - Coalesce duplicate invalidation pushes to each facet's latest generation and
    prevent slower stale Store pulls from replacing newer CLI projections.
  - Remove Store polling from healthy subscriptions and retain one bounded
    backend-owned fallback only for data-home, Store-root, or watcher observation
    gaps.
  - Make reactive runtime teardown idempotent and asynchronous so fallback checks,
    Store/Planning/data-home leases, path subscriptions, and physical watcher
    roots are fully released.
  - Map external registered-Store edits to Store/Context invalidation and prove
    two-client convergence across registry edits, concurrent settlements,
    reconnect, and root disappearance.
  - Replace generic task progress with formal tracked-artifact progress, grouped
    schema-document checklist analytics, and attributed Apply instruction
    progress. Tracked globs follow OpenSpec 1.6 selection/fallback semantics,
    `0/0` remains `no-tasks`, and divergent Apply counts stay visible without
    normalization. Every formal task retains its exact source file and file-local
    checkbox index so guarded mutations update the tracked artifact rather than a
    fixed `tasks.md`. Task writes use reactive file state, immediately refresh
    subscribed projections, and lock the active task control until settlement.
  - Replace bare Spec ids and RPCs with one Core-owned compound identity and
    source-aware Catalog/Document contract. Enumerate every Doctor-declared
    direct Reference through typed per-Store Spec list commands, retain partial
    failure evidence, and keep detail CLI-backed and read-only; routes, search
    records, caches, View Transitions, static providers, and SSG enumeration
    preserve full source identity.
  - Attribute Dashboard planning metrics to the CLI-selected root, expose its
    source, Store, and direct Reference evidence, and keep the Code Git snapshot
    distinct from an optional Planning repository. Workflow completion no longer
    implies archive readiness.
  - Keep the active Change list writable-Planning-root-only and derive its state
    from the full formal tracked-task phase, including an explicit `no-tasks`
    presentation that cannot become workflow or archive completion.
  - Preserve typed CLI Status/Instructions paths, action context, References, and
    explicit Store selection on Change detail. Archive now uses one Server-owned
    Root Context selection for strict validation and archive, retains multiline
    diagnostics, and never starts a synthesized validation-bypass retry. The
    legacy direct filesystem rename endpoint is removed so no public Archive path
    bypasses CLI evidence.
  - Replace generic `cli.execute` / arbitrary-command streaming RPCs with
    dedicated buffered and streamed OpenSpec argv procedures. Both reject Archive
    before `CliExecutor` starts, fixed global installation has its own route, and
    `archiveStrictStream` remains the only public application Archive mutation.
  - Serialize Planning-root replacement around one active service record. Root
    changes and disappearance retire obsolete watcher/invalidation leases,
    Kernel, hooks, Search, Dashboard, and preview state before callers observe a
    completed transition; final backend disposal remains idempotent.
  - Own every streamed CLI child through one settlement-aware handle. Cancellation
    requests SIGTERM, escalates to SIGKILL after a bounded grace period, and keeps
    the Planning-root lease until child close; backend disposal actively cancels
    attached streams and awaits settlement without depending on client detach.
  - Make each Web CLI queue item one exhaustive typed transport that derives its
    logical preview and subscription together, then replaces the preview with the
    backend-emitted effective command instead of accepting caller-authored argv as
    a second display truth.
  - Reject non-canonical filesystem-backed Spec and Change ids through one shared
    Core/Server guard before any read or mutation can escape its entity root.
    Entity-relative file and glob paths use the same boundary before OPSX queries,
    subscriptions, watcher dependencies, previews, or writes touch the filesystem.
  - Default the Spec Catalog to writable Owned entries and place direct
    Referenced Specs in a Store-grouped, visibly read-only sibling view while
    retaining compound routes for duplicate ids.
  - Scope live project Search to Active root by default and expose direct
    Referenced Specs through an explicit sibling scope. Shared engines filter
    source before scoring and limit, while Store-qualified live hits preserve
    compound identity. Current static snapshots remain Owned-only, so static
    Referenced Search is neutral-empty until the explicit 7.x export policy.
  - Make Settings a read-only projection of Root Context and Environment Global
    diagnostics, with launch-project tool detection and initialization state kept
    current through generation-safe reactive subscriptions.

- 39ac6ce: Hosted environment protocol, backend Access Gate, and App Store Manager wiring.

  The backend now issues an opaque stable `envUri` (host identity + effective OpenSpec data home,
  SHA-256 hashed, non-dereferenceable) and a three-fact capability vocabulary
  (`stores.inspect`, `stores.mutate`, `contexts.inspect`) — compatibility facts, never permissions.
  Backend health carries `apiBaseUrl`, `cliVersion`, `envUri`, root summary, `hostedCapabilities`, and
  `accessGateEnabled`. Store mutations are backend-owned
  (`accepted -> running -> succeeded | failed | indeterminate`) with request-id deduplication; V1 has no
  Cancel and no retry.

  An optional whole-backend Access Gate is enabled by `--auth` (generates a 256-bit Bearer credential) or
  `--password` (normalizes an operator secret). When enabled, the gate protects every HTTP, tRPC, PTY
  WebSocket, file, terminal, and notification transport. HTTP uses the Authorization header; PTY WebSocket
  authenticates in its first message; rejected requests get a neutral 401 that never echoes the credential.
  Non-loopback gated deployments require HTTPS/WSS. Absent by default, the unguarded dev workflow is
  unchanged.

  The App Environment Center groups online backends by `envUri` and gates Store views through the
  `stores.inspect` capability; the Store Inspector fetches Inventory/Doctor through the hosted REST
  boundary. Store Manager remains explicitly experimental.

- cdb2cb5: Static export now supports direct OpenSpec References and publication privacy.

  `ExportSnapshot.meta` is root-aware and privacy-safe: it carries `observedAt`,
  `projectName`, CLI-resolved `root` provenance, and `referencePolicy`. The absolute
  `meta.projectDir` is removed. `specs[].identity` is the compound `SpecIdentity`
  union (owned | referenced) so exported referenced Specs keep `(storeId, specId)`
  identity across routes, search, and the static catalog.

  `openspecui export` gains `--references <include|omit>`, required when the planning
  root declares effective References. `include` materializes direct Reference Specs
  through official `list --specs --store --json` / `show --type spec --store --json`
  (complete-or-fail, never transitive); `omit` records an explicit omission state.
  A single publication redaction boundary strips absolute paths, host identity, and
  gates the Git remote behind the explicit include policy.

  Referenced Specs hydrate in the static provider/search/SSG under their compound
  routes (`/specs/referenced/<storeId>/<specId>`), scoped to `referenced-specs`
  search, with an explicit omission error when absent.

## 5.0.0

### Major Changes

- 3019d08: Target the OpenSpec CLI 1.5.x line with OpenSpecUI 5.x.

  OpenSpecUI follows a strict 1:1 major-to-minor version law: one OpenSpecUI
  major line targets exactly one OpenSpec CLI minor line (2.x→1.2, 3.x→1.3,
  4.x→1.4, 5.x→1.5). This release introduces the 5.x line for OpenSpec CLI 1.5.x.
  - OpenSpec CLI `>=1.5.0 <1.6.0` is the current/recommended line.
  - OpenSpec CLI `>=1.4.0 <1.5.0` is accepted as legacy-compatible.
  - OpenSpec CLI 1.3.x and older are no longer supported (each line
    backward-supports only the previous CLI minor line).

  Note: 4.1.0 was published to npm as a transition artifact; 5.0.0 is the
  correct line going forward. The Stores panel (beta) and navigation
  improvements ship on this line.

## 4.1.0

## 4.0.2

## 4.0.1

### Patch Changes

- 962795a: Re-release the 4.x line as 4.0.1.

  `4.0.0` is permanently blocked on npm: it was published then unpublished on
  2026-05-22 for `@openspecui/core`, `@openspecui/search`, and `openspecui`, and
  npm forbids re-using a published-then-unpublished version. The fixed group moves
  together, so the first installable 4.x release is `4.0.1`. No code changes beyond
  the 4.0.0 CLI-1.4 line bump.

## 4.0.0

### Major Changes

- b8d85f9: Release OpenSpecUI 4.0 aligned with OpenSpec CLI 1.4 workflows.
  - Establish OpenSpecUI 4.x as the OpenSpec CLI 1.4.x target line while accepting 1.3.x as legacy-compatible.
  - Block OpenSpec CLI versions outside `>=1.3.0 <1.5.0`.
  - Sync AI tool metadata with OpenSpec CLI 1.4.1, including Kimi CLI and Mistral Vibe skills-only tools.
  - Update documentation, reference guard, and in-app copy for the OpenSpec CLI 1.4 line.

## 3.12.0

### Minor Changes

- dc997ea: Project task progress from schema-matched Markdown checklist items across active and archived changes.

## 3.11.6

### Patch Changes

- 13801a5: Stop preinstalling the Local-Transformers runtime at startup. The runtime is now installed only when the translation settings panel asks for it, so the default install graph no longer pulls in `@huggingface/transformers` or `onnxruntime-node` unless the user opts into that engine.

## 3.11.5

### Patch Changes

- a055d57: Fix translation reliability around managed local engines and markdown rendering.
  - preserve translation config writes without overwriting sibling defaults
  - honor global-first translation settings with project overrides
  - keep managed local engine readiness and selected download groups in sync
  - translate markdown table cells in bilingual/direct rendering
  - refine inline markdown code styling

## 3.11.4

### Patch Changes

- f66c98c: Bundle local mono fonts instead of loading Google Fonts at runtime, and restore persisted project navigation layout on initial load.
- c265719: Add shared terminal keybindings for OS copy/paste behavior, preserve terminal selection when switching InputPanel tabs, and translate terminal touch gestures into mouse events for mobile terminal interaction.
- b02c131: Improve translation reliability by enforcing per-item timeout/error handling across service-side translators, mapping managed-local memory budgets into runtime and worker execution strategy, and surfacing segment-level retry flows with configurable smoke-test timeouts in the settings UI.
- e078127: Keep the CT2 model download card in a loading state while artifact profiles are still resolving, ignore malformed translation segments before rendering translated Markdown, and surface unsupported local-llama GGUF groups as explicit runtime compatibility failures before translation starts.

## 3.11.3

### Patch Changes

- bc8e0a8: Add the managed `local-llama` translation engine across the shared core/server/web stack, with host-owned optional runtime installation for `node-llama-cpp` and GGUF model selection.

  Also tighten the managed-local translation UX by returning recommended models for empty search, preserving server/local panel truth before auto-refreshing artifacts, and fixing local translation state handling regressions surfaced by CT2 and segment patch flows.

## 3.11.2

### Patch Changes

- afedcb6: Add the Local-CT2 translation engine and lifecycle-managed runtime installation flow, and fix the managed-local/document-translation regressions discovered during real walkthroughs.

## 3.11.1

### Patch Changes

- c17d198: Fix the published runtime dependency graph so `openspecui` and `@openspecui/server`
  do not require `tsx` as an installed runtime dependency.

  Fix the shared file detail layout so the editor pane and file tree share one bounded
  height, keep their own internal scrolling, and restore HTML files to preview mode so
  their preview actions remain available by default.

- ec56e7f: Fix the published runtime package layout so `@huggingface/transformers` stays
  external to the CLI/server bundle and can resolve its native runtime
  dependencies from installed package dependencies.

  Unify Local-Transformers model profile state behind the server `panelState`
  source of truth so Settings chips render selection, download status, and file
  progress from the same model lifecycle snapshot.

- da4b8ee: Align Local-Transformers runtime identity between Translation Test and page translation
  so both paths persist the same selected model/profile snapshot.

  Block incompatible directional local models before document translation starts, including
  page-level detected source-language groups, instead of letting ONNX runtime fail later.

## 3.11.0

### Minor Changes

- eba707d: Add backend-backed folder file preview, edit, and dedicated HTML preview entries for changes and archives.

### Patch Changes

- Updated dependencies [eba707d]
  - @openspecui/core@3.11.0
  - @openspecui/server@3.11.0

## 3.10.0

## 3.9.0

## 3.8.0

### Minor Changes

- 4f43845: Switch translation engines to bundled dynamic imports and batch translation.

  Notable translation engine changes:
  - rename engine ids to `browser | local | openai`
  - rename translator packages to `@openspecui/local-translator` and `@openspecui/openai-completion-translator`
  - replace single `translate(...)` with `batchTranslate(...)`
  - remove engine install/cancel install flows and old `nmt/ai` config keys
  - add resumable Local-Transformers model downloads with byte-level progress recovery

## 3.7.2

### Patch Changes

- f679575: Unify the shared change and archive document detail UI, keep detail heading anchors aligned,
  normalize pnpm CLI argv separators, and tighten translation UX with unavailable-state buttons
  plus dark-mode-safe target language popovers.

## 3.7.1

### Patch Changes

- 9745b8f: Add development conditional exports so source-mode worktree runtimes resolve workspace TypeScript sources while published/default runtimes keep using dist artifacts.
- c2a5e29: Fix document translation cache in the packaged CLI by resolving the native SQLite binding from runtime dependencies.
- 9745b8f: Reject incompatible worktree handoff targets with a shared runtime capability contract and harden notification config defaults.

## 3.7.0

### Patch Changes

- b491529: Render archived OPSX entities from schema-neutral file detail instead of the legacy spec-driven change projection.

## 3.6.1

### Patch Changes

- 026e05d: Fix TopLayer entry button sizing and PopArea view-transition shell layering.

## 3.6.0

## 3.5.2

### Patch Changes

- 5e63308: Fix mobile floating input panel chrome and settings switch semantics.

## 3.5.1

## 3.5.0

## 3.4.1

## 3.4.0

### Minor Changes

- f9b63a0: Add terminal shell profiles and data-driven spawn commands with shared create-terminal flows.

## 3.3.0

### Minor Changes

- 1815ef5: Add project-local `openspec/openspecui.hooks.ts` support with `onReadDocument` and `onRunWorkflow` hooks, processed/source document projections for live/search/export, and OPSX workflow invocation preparation through the server runtime.

## 3.2.3

### Patch Changes

- 21d2393: Fix view transition masks for tabs and page navigation, and restore stable scrolling layouts in Config panels.

## 3.2.2

### Patch Changes

- 238976d: Fix the shared tabs chrome so the default underline indicator stays within the tab strip, restore the terminal tab active state so it visually joins the terminal content, and correct tab view-transition direction handling. Document the preferred local workflow of running `pnpm dev` first and using `pnpm openspecui` only to verify bundled CLI-served behavior.

## 3.2.1

### Patch Changes

- bdeb61d: Polish terminal theme application and terminal tab chrome so the terminal header matches the active terminal theme, tab overflow stays horizontally scrollable, and inactive tab motion uses a smoother iOS-style transform without causing vertical scroll jitter.

## 3.2.0

### Minor Changes

- b57eb85: Add configurable terminal light and dark themes, follow app or system theme selection, and reduce default markdown reading density to ease visual fatigue.

## 3.1.2

## 3.1.1

## 3.1.0

### Minor Changes

- 0658249: Simplify the hosted app architecture so `app.openspecui.com` acts only as a PWA shell that opens backend-owned OpenSpecUI pages via the new `/api/health` embedding contract.

## 3.0.1

### Patch Changes

- 2e2b59f: Add project-level OPSX agent invocation mode preference and support compose or command dispatch for eligible OPSX actions.

## 3.0.0

### Major Changes

- cc396b9: Release OpenSpecUI 3.0 aligned with OpenSpec CLI 1.3 workflows.
  - Establish OpenSpecUI 3.x as the OpenSpec CLI 1.3.x target line while accepting 1.2.x as legacy-compatible.
  - Block OpenSpec CLI versions outside `>=1.2.0 <1.4.0`.
  - Normalize `openspec instructions apply --json` context files to artifact-to-path-array mappings, matching OpenSpec CLI 1.3 while preserving legacy single-path output.
  - Sync AI tool metadata with OpenSpec CLI 1.3.1, including Bob Shell, ForgeCode, Junie, Lingma, Copilot detection paths, and OpenCode `.opencode/commands/`.
  - Update documentation, specs, and reference checks for the OpenSpec CLI 1.3 line.

## 2.3.7

## 2.3.6

## 2.3.5

## 2.3.4

## 2.3.2

### Patch Changes

- 6f24a96: Fix the Dashboard Specifications summary metadata to show relative time before the spec id.

## 2.3.1

### Patch Changes

- 74fb6b9: Polish dashboard card metadata layout and restore Safari-compatible bottom panel resizing.

## 2.3.0

### Minor Changes

- 2023e8b: Add native view-transition navigation for top-level routes, shared-element detail handoffs, and routed tab carousels, while restructuring Git detail loading for faster patch delivery and smoother bottom-panel interactions.

## 2.2.4

### Patch Changes

- 8823a45: Align dev dist output behavior and publish CLI patch alongside the web package update.
  - Update `@openspecui/web` `dev:dist` to use `--emptyOutDir true` in watch mode.
  - Publish a matching `openspecui` patch release so CLI consumers pick up the latest bundled web assets.

## 2.2.0

### Minor Changes

- abe56de: Add a dedicated live Git panel with changed-file detail, worktree switching handoff, and shared Git snapshot UI primitives.

## 2.1.7

### Patch Changes

- 750405c: Improve the dashboard Git Snapshot panel with chronological entry ordering, commit/uncommitted timestamps, and optional auto-refresh presets.

## 2.1.6

### Patch Changes

- bbf350d: Fix the CLI startup banner to show the current package version and prevent stale cross-project navigation state from breaking change detail pages.

## 2.1.5

### Patch Changes

- 6f2f1b3: Fix dashboard recency ordering and make local CLI dev prefer the latest web build.

## 2.1.4

### Patch Changes

- 164ab2c: Clarify the hosted app launch contract for `openspecui --app[=baseUrl]`, including same-scope PWA reuse, browser fallback behavior, and matching UI/docs messaging across the CLI, settings page, and website.

## 2.1.3

### Patch Changes

- cb76966: Improve init/settings ergonomics, reduce noisy config persistence, and keep local web assets in sync for CLI and dev workflows.

## 2.1.2

### Patch Changes

- 24bff06: Fix hosted app refresh and update reliability across deployed builds.
  - register the hosted app service worker as a module so versioned iframe routes stay on the correct channel shell after refresh
  - distinguish deployed app manifests and prewarm new hosted caches before prompting for reload
  - improve hosted app shell refresh/loading behavior and align website entry copy for the app mode

## 2.1.1

### Patch Changes

- a9df0b1: Fix hosted app shell synchronization, harden versioned service-worker navigation, and refine dashboard git snapshot interactions.

## 2.1.0

### Minor Changes

- 143b916: Add hosted app distribution support across the CLI, server, and web runtime.
  - add `openspecui --app` with configurable hosted app base URLs and local hosted-app dev mode
  - expose hosted session/bootstrap helpers so versioned frontend entries can reconnect to the correct backend
  - include hosted-app settings and faster dashboard overview loading for the web UI
  - scope xterm input-panel persisted state by hosted session to avoid cross-tab leakage

## 2.0.2

### Patch Changes

- 8ed4585: Move dashboard git refresh stamp into Git metadata (`.git`/worktree `gitdir`) so OpenSpecUI no longer creates `openspec/.openspecui-dashboard-git-refresh.stamp` in user projects.

  When Git metadata is unavailable, dashboard refresh becomes a no-op instead of writing a fallback project file.

## 2.0.1

### Patch Changes

- 3cccae3: Fix OPSX propose/verify routing and dialog flow, and apply theme bootstrap on app initialization so settings theme works immediately without visiting settings first.

## 2.0.0

### Major Changes

- 5edd6b1: Release OpenSpecUI 2.0 aligned with OpenSpec 1.2 workflows.
  - Require OpenSpec CLI >= 1.2.0 in UI compatibility gate.
  - Add OpenSpec 1.2 profile/sync visibility and update actions in Settings.
  - Support OpenSpec 1.2 tool set updates (including Kiro and Pi) and new workflow skills.
  - Update init flow to support auto-detect mode and profile override semantics.
  - Refresh docs with versioned 1.x references and new 2.x root README guidance.

## 1.6.2

### Patch Changes

- fcfb701: Move terminal InputPanel entry from floating FAB to the terminal toolbar, harden InputPanel remount lifecycle recovery, and improve schema-driven workflow compatibility by removing proposal/tasks/design hard assumptions from dashboard metadata paths.

  Also evolve `opsx-collab-pr-loop` into dedicated loop artifacts under `loop/*` (intake, research-plan, implementation, checkpoints) with apply tracking on `loop/checkpoints.md`.

## 1.6.1

### Patch Changes

- 9966b7a: Refactor code editor config shape from `codeEditorTheme` to `codeEditor.theme`, and keep GitHub as the default editor theme.

## 1.6.0

### Minor Changes

- 1f2ad09: Improve dashboard and schema workflows with better static/live parity.
  - enhance dashboard cards and historical trend plumbing with git-backed static data mapping
  - improve schema file explorer interactions: robust context-menu anchoring, read-mode properties action, and mobile current-file menu
  - improve static export UX and path display mapping, including project/npm scoped display paths
  - add safer CLI export package resolution behavior and test coverage for local/dev package ranges

## 1.5.1

### Patch Changes

- 9b8d4bd: Fix SSG export package resolution by dynamically reading `@openspecui/web` from nearest `package.json` and treating local package protocols (`workspace:`, `file:`, `link:`) as local/dev mode.

## 1.5.0

### Minor Changes

- 67d7d16: Finalize the dashboard live workflow iteration with stronger operational context and static parity:
  - redesign Dashboard top section into objective `Workflow Progress` + `Git Snapshot`
  - add git snapshot model/refresh lifecycle and compact diff-focused rendering
  - harden objective trend windowing and availability semantics
  - archive and sync the `dashboard-live-workflow-status` OpenSpec change artifacts
  - export and consume OpenSpecUI config in static snapshots for consistent Settings/Dashboard behavior

### Patch Changes

- a29c5a8: Improve dashboard with a new objective overview data model and reactive subscription:
  - add backend `dashboard` get/subscribe API
  - include spec/requirement counts and active/completed/in-progress change metrics
  - show per-spec requirement breakdown and per-change task progress in UI
  - support static export mode via dashboard overview mapping

## 1.4.0

### Minor Changes

- Improve terminal interaction reliability, including InputPanel state persistence and ghostty virtual cursor behavior.

## 1.3.0

### Minor Changes

- 7c7735b: Add OPSX compose workflow for change actions: actions now open a pop-area prompt editor with terminal target selection, copy/save-to-history controls, and send-to-terminal flow.

  Improve terminal input safety/feedback by surfacing write readiness and sanitizing generated payloads before dispatch.

  Enable InputPanel FAB usage on desktop while keeping touch-device keyboard suppression behavior.

  Refine compose dialog/editor layout controls and add route/navigation support for `/opsx-compose`.

## 1.2.0

### Minor Changes

- Add a full pop-area based `/opsx:new` creation flow and unify terminal close lifecycle with callback metadata.
  - Replace dashboard/changes prompt-based creation with `/_p=/opsx-new` workflow UI.
  - Add advanced argument chips on `/opsx-new` while keeping official `new change` flags.
  - Extend PTY create/list protocol with `closeTip` and `closeCallbackUrl` metadata.
  - Execute close callbacks from a single terminal close path after process exit (internal route push or external URL open).
  - Add tests for new pop route mapping, command assembly, and terminal close callback behavior.

## 1.1.2

### Patch Changes

- Refactor OPSX config data flow to use a single `configBundle` subscription path.
  - unify config/schemas page schema metadata loading through one reactive bundle
  - remove deprecated split schema subscriptions from server and web hooks
  - optimize kernel-backed read lifecycle for faster first paint in config views

## 1.1.1

### Patch Changes

- Improve static export UX and reliability.
  - Move static snapshot status from the top banner into the bottom status bar.
  - Keep static-mode status semantics consistent (`Static` instead of `Offline`).
  - Fix static OPSX data adapters so `/changes` and change detail artifact content render from `data.json`.

## 1.1.0

### Minor Changes

- Release a minor version focused on platform reliability and search/productivity upgrades:
  - Add reactive search architecture with shared provider-based search engine and pop-area search UX.
  - Improve pop dialog lifecycle to make open/close behavior deterministic across routes and interactions.
  - Enhance CLI execution-path detection/config flow and related runtime diagnostics.
  - Improve terminal/session behavior and cross-platform compatibility, including Windows execution fixes.

## 1.0.4

### Patch Changes

- 74afc3f: Improve CLI configuration initialization and developer workflow stability.
  - Fix config persistence bootstrap by creating `openspec/` before writing `.openspecui.json`, so missing project config paths are no longer misreported as CLI-unavailable errors.
  - Improve dev workflow with a Bun/OpenTUI multi-tab `pnpm dev` experience and terminal rendering pipeline upgrades for PTY-style output, color-preserving display, and more reliable task lifecycle handling.
  - Fix Windows PTY startup defaults by resolving shell command from `ComSpec` (fallback to `cmd.exe`) instead of unix-only `/bin/sh`, and return structured `PTY_CREATE_FAILED` errors when PTY session creation fails.

## 1.0.3

### Patch Changes

- 74afc3f: Improve CLI configuration initialization and developer workflow stability.
  - Fix config persistence bootstrap by creating `openspec/` before writing `.openspecui.json`, so missing project config paths are no longer misreported as CLI-unavailable errors.
  - Improve dev workflow with a Bun/OpenTUI multi-tab `pnpm dev` experience and terminal rendering pipeline upgrades for PTY-style output, color-preserving display, and more reliable task lifecycle handling.

## 1.0.2

### Patch Changes

- Improve CLI configuration reliability and in-app recovery flow.
  - Add strict `execute-path` behavior: when user-configured, it is used as the only runner candidate (no implicit fallback), so invalid paths are surfaced immediately.
  - Improve command parsing for `execute-path` with robust quoted/Windows-path handling and `command + args` persistence.
  - Unify config write path on `config.update`, keep `config.subscribe` as the single reactive config stream, and fix reactive config push after writes.
  - Upgrade the `OpenSpec CLI Required` modal to support inline `execute-path` input/save/recheck and auto-close on successful availability checks.
  - Improve dev workflow so root `pnpm dev` also watches and rebuilds `@openspecui/core`, with server dev watching core dist changes.

## 1.0.1

### Patch Changes

- Fix CLI runtime PTY loading in `bunx`/`npx` installs by externalizing `@lydell/node-pty` from the bundle and resolving it from runtime dependencies.

## 1.0.0

### Major Changes

- Release all workspace packages to `1.0.0` for the new major release.

## 0.9.5

### Patch Changes

- fix @openspecui/web version

## 0.9.4

### Patch Changes

- Fix preview server command to use correct package manager exec syntax

## 0.9.3

### Patch Changes

- optimize SSG export implementation

## 0.9.2

### Patch Changes

- Fix export command for production use
  - Production HTML export now shows instructions instead of failing
  - JSON export works in both development and production

## 0.9.1

### Patch Changes

- Add --format option to export command
  - Support `--format=html` (default) for full static site export
  - Support `--format=json` for data-only export
  - Fix local dev mode SSG workflow

## 0.9.0

### Minor Changes

- 28db01c: Refactor SSG to use Vite official pattern
  - Simplified SSG implementation using Vite's official pre-rendering approach
  - Added `prerender.ts` script that uses HTML template from `vite build`
  - Removed complex runtime Vite build from old `cli.ts`
  - Removed ai-provider dependency from server and cli packages
  - Added Changesets for version management

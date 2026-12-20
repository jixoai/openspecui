## Implementation State

The shared Web `Switch` owner now delegates generic on/off state, native form participation, and keyboard/focus semantics to `@ui-sdk/react/switch` from the exact beta.26 SDK pair, while preserving OpenSpecUI's public props, controlled callback contract, visual geometry/classes, and all six existing consumer files. The SDK pin rotates in the same slice from `0.1.0-beta.25` to `0.1.0-beta.26` for both `@ui-sdk/core` and `@ui-sdk/react`; existing Tabs contracts are re-verified on beta.26.

## Decisions Taken

- Shared Switch is the next production slice after the completed/released Tabs slice; Dialog, Popover, and Tooltip remain deferred and ContextMenu/Menu remains no-go at beta.26 (no collision boundary).
- Use SDK `Switch` root button + `SwitchThumb`; map `checked/onCheckedChange/disabled/readOnly/required/name/id/ariaLabel/onFocus/onBlur` directly to the primitive, and keep caller-supplied visual classes on the SDK root/thumb.
- Keep `checked` strictly caller-owned (`SwitchOptions.checked` + `onCheckedChange` callback); no SDK state is used as domain state.
- Accept the SDK switch keyboard/form contract: Space/click/label toggle, Enter submits enclosing form without toggling; native hidden checkbox makes `required` validation and checked-only `FormData` submission real. This is a documented change from the previous hand-written button's Enter-toggles and hidden-input-empty-string behavior.
- Do not import SDK `web.css` or `layer.css`; only the SDK primitive's inline input style is present and causes no layout/overflow change.

## Verification Evidence

- Exact beta.26 isolated fixture (before workspace pin): all 7 assertions passed (root button/id/aria/classes + thumb class, hidden checkbox + required validity, controlled click + label activation once, focus/blur forwarding, readOnly guard, disabled guard, named input check).
- Red proof: new `switch.test.tsx` against the old hand-written owner failed at native checkbox lookup (`Expected a native checkbox input for the switch`) and missing `aria-disabled="true"` (2 failed / 4 passed); native `input[type="hidden"]` cannot satisfy native required validation.
- Focused unit after implementation: `pnpm --filter @openspecui/web exec vitest run --project unit src/components/switch.test.tsx` passed **6/6**.
- Related unit (with beta.26 and Switch consumers): `switch.test.tsx`, `tabs.test.tsx`, `terminal-command-form.test.tsx`, `terminal-spawn-command-dialog.test.tsx` passed **34/34** (6 + 14 + 2 + 12).
- Focused Chromium: `pnpm --filter @openspecui/web exec vitest run --config vitest.browser.config.ts src/components/switch.browser.test.tsx` passed **2/2**; Tabs Chromium passed **5/5** on beta.26; combined run 7/7.
- `pnpm --filter @openspecui/web typecheck` and `pnpm --filter @openspecui/app typecheck` passed after Switch implementation.
- Full Web unit suite: `pnpm --filter @openspecui/web test` passed **198 files / 1280 tests**; full App unit suite `pnpm --filter @openspecui/app test` passed **68 files / 384 tests**.
- Root browser CI: `pnpm test:browser:ci` passed (exit 0); Web targeted Chromium ran **9 files / 30 tests** including the new Switch fixture, and Storybook ran **4 files / 12 tests**.
- Repository typecheck: `pnpm typecheck` passed (website reported 3 pre-existing Svelte warnings, 0 errors).
- `pnpm format:check` passed on 13 changed files; `pnpm lint:ci` reported **0 errors / 6 pre-existing warnings**.
- Static gate: clean `rm -rf packages/web/dist-ssg packages/web/.vite` followed by `pnpm --filter @openspecui/web build:ssg` passed. Real CLI export `pnpm exec tsx --conditions=development packages/cli/src/cli.ts export -o /tmp/openspecui-export-ui-sdk-switch-20261220 --clean` completed with static site generated after the pinned OpenSpec 2.4.1 CLI config was attached for the run; temporary config and export directory were removed afterward.
- `node .../openspec.js validate adopt-ui-sdk-switch --strict` passed; `git diff --check` clean.
- Pending: independent focused review and any resulting corrections.

## Divergence Notes

- Old Switch mounted a hidden `input type="hidden"` only when `name` was supplied; SDK mounts a clipped native checkbox input for every Switch and applies `name` when supplied. No production call site currently passes `name`, but the new form semantics are now explicit.
- Enter behavior changed to the SDK/WAI switch contract (submit form, never toggle); browser fixture covers it. Existing consumers use click/pointer flows and were rechecked.
- The `Switch` unit test header was added/updated because the file and production owner were modified; all touched TS/TSX files carry timestamped intent headers.

## Owner Manual Walkthrough Cases

Preparation cases for Owner acceptance (automated evidence is not a substitute):

1. **Settings switches** — Open Settings (light and dark, desktop and 360px container), toggle Translation enable/cache and Terminal cursor blink with pointer and Space; verify checkbox state, resulting persisted setting, visual thumb translation/focus ring, and no layout overflow. Then focus a switch and press Enter outside a form: it should not toggle; no form navigation.
2. **Archive and Verify modals** — Open Archive modal and Verify page, toggle Skip specs/Skip validation/Strict with pointer and Space; verify disabled/running guards block toggles and callbacks, and modal layout/readability remains unchanged.
3. **Terminal command form** — Open a Terminal spawn-command config dialog with a boolean option; toggle its Switch, verify id/label association (`htmlFor`), enabled/disabled/readonly behavior, required form behavior, and Save/validation behavior remain intact.
4. **Native form and label** — In a disposable form with a named required Switch, press Space to toggle, verify required submission becomes valid and checked-only value submits; test wrapping label click toggles once and Enter submits without toggling.

## Loopback Triggers

- SDK Switch DOM/styling cannot preserve the shared button/thumb classes, focus ring, or consumer label/row geometry without a parallel switch owner.
- Beta.26 pin rotation breaks existing Tabs or other shared components enough that a targeted rollback or separate pin strategy is required.
- Existing consumers depend on the old Enter-toggles or hidden-input empty-string semantics and cannot be safely aligned to the documented native checkbox contract.
- Form participation or label activation causes duplicate toggles or unintended submit/navigation in real product surfaces.

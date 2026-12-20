<!--
Orthogonal intents (created 2026-12-20 Asia/Shanghai):
1. Adopt the exact beta.26 Vercel UI SDK React ToggleGroup/Toggle primitives for the shared single-select segmented ButtonGroup.
2. Preserve OpenSpecUI visual geometry, caller-owned selected state, callbacks, tooltips, icons, and existing consumer contracts.
3. Retain accessible button-toggle semantics (`aria-pressed`) while adding a named group and roving keyboard focus.

Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
-->

## ADDED Requirements

### Requirement: Shared Segmented Button Group Semantics

The shared Web `ButtonGroup` owner SHALL delegate generic single-select toggle state, group semantics, roving focus, and keyboard activation to the admitted Vercel UI SDK React `ToggleGroup` and `Toggle` primitives while retaining OpenSpecUI ownership of visual geometry and tokens, option presentation, per-option Tooltips, caller-controlled selection, and domain authority. The group SHALL expose an accessible name and every option SHALL remain a native toggle button with `aria-pressed`.

#### Scenario: Named group and controlled single selection keep caller authority

- **GIVEN** an OpenSpecUI consumer rendering `ButtonGroup` with a required `ariaLabel`, `value`, and `options`
- **WHEN** the group renders
- **THEN** the container SHALL expose `role="group"` and the supplied accessible name
- **AND** the active option SHALL expose `aria-pressed="true"` while inactive options expose `aria-pressed="false"`
- **AND** activating a different enabled option SHALL invoke the existing `onChange` callback once with that option value, leaving selection and domain mutations with the caller
- **AND** activating the already active option SHALL NOT invoke `onChange` with the same value

#### Scenario: Controlled refusal and disabled options preserve ownership

- **GIVEN** a controlled `ButtonGroup` whose owner refuses to update `value`, and an option marked `disabled`
- **WHEN** the user activates the refused option or the disabled option
- **THEN** the rendered pressed state SHALL remain on the owner's current value
- **AND** the disabled option SHALL expose `aria-disabled="true"` / `data-disabled`, ignore presses, and remain visually disabled without invoking `onChange`
- **AND** a disabled option SHALL remain reachable through roving arrow focus while ignoring keyboard activation

#### Scenario: Roving keyboard focus and activation

- **GIVEN** a focused `ButtonGroup` with multiple enabled options
- **WHEN** the user presses ArrowLeft, ArrowRight, Home, or End
- **THEN** focus SHALL move according to the roving group order without changing the selected value or invoking `onChange`
- **AND** pressing Space or Enter on a focused option SHALL activate it and invoke `onChange` once for that value
- **AND** the group SHALL have a single tab stop (initially the active or first enabled option, then the last focused option)

#### Scenario: Option presentation, tooltips, and disabled accessibility remain compatible

- **GIVEN** `ButtonGroup` options using `label`, `icon`, `ariaLabel`, `tooltip`, `tone="terminal"`, and `presentation="label" | "icon-only" | "icon-label"`
- **WHEN** the group renders
- **THEN** it SHALL preserve the existing container geometry, heights, spacing, border separators, active/inactive/disabled visual states, and narrow inline containment
- **AND** icon-only options SHALL keep their accessible names and native `title` while label and icon-label options keep their visible content
- **AND** options with Tooltip content SHALL continue showing the existing Base UI Tooltip on focus/hover, including disabled options through the existing disabled-trigger wrapper
- **AND** the beta.26 SDK dependency pin, Web/App build boundaries, and static/live shared component behavior SHALL remain intact across all existing consumers

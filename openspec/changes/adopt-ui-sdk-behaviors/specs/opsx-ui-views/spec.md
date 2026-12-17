<!--
Orthogonal intents (created 2026-12-15 Asia/Shanghai):
1. Adopt the Vercel UI SDK React Tabs primitive as the shared tab-widget semantics owner.
2. Preserve OpenSpecUI tab identity, callbacks, sibling actions, panels, reorder, indicator, and scroll ownership.

Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"。Owner approval (2026-12-15): "批准" — implement the approved Tabs behavior slice after the exact beta.25 compatibility proof.
-->

## ADDED Requirements

### Requirement: Shared Tab Widget Semantics

The shared Web/App Tabs owner SHALL delegate generic tab-widget semantics and keyboard focus to the admitted Vercel
UI SDK React Tabs primitive while retaining OpenSpecUI ownership of tab identity, callbacks, sibling controls,
drag reorder, panel policy, indicator geometry, bounded scrolling, Terminal palette styling, and Workspace iframe
lifetime. All tab families SHALL render one accessible tablist with selected state and linked panels; arrow
navigation SHALL use manual activation so focus movement never invokes route, Workspace, or Terminal selection.

#### Scenario: Tabs expose linked tablist, tab, and panel semantics

- **GIVEN** a shared Tabs owner with two or more tabs and an accessible tablist label
- **WHEN** the tabs render
- **THEN** the list SHALL have role `tablist`
- **AND** each trigger SHALL have role `tab`, `aria-selected`, and one roving tab stop
- **AND** each mounted tab panel SHALL have role `tabpanel` with `aria-labelledby` pointing at its tab
- **AND** the active tab SHALL expose `aria-controls` pointing at its panel

#### Scenario: Manual arrow focus never activates a route-backed tab

- **GIVEN** a tablist with a selected tab and at least three tabs
- **WHEN** focus is on a tab and the user presses ArrowLeft, ArrowRight, Home, or End
- **THEN** focus SHALL move according to orientation without calling `onTabChange`
- **AND** the selected tab and active panel SHALL remain unchanged

#### Scenario: Enter, Space, and pointer activation use the existing callback

- **GIVEN** an unselected tab in the tablist
- **WHEN** the user presses Enter or Space on the focused tab, or activates it by pointer
- **THEN** the tab SHALL become selected and the existing `onTabChange` owner SHALL be called once for that tab
- **AND** the active panel SHALL follow the selected tab

#### Scenario: Re-activating the selected tab still reaches the existing owner

- **GIVEN** a tab is already selected
- **WHEN** the user activates that same tab by pointer or native keyboard activation
- **THEN** the existing `onTabChange` owner SHALL still be called once with that tab id
- **AND** selection and panel state SHALL remain on that tab

#### Scenario: Tab removal settles deterministically without synthesized callback

- **GIVEN** an uncontrolled tab owner whose currently selected tab is removed from the list
- **WHEN** the remaining tabs render
- **THEN** the first remaining tab SHALL become selected
- **AND** removal SHALL NOT synthesize an `onTabChange` callback
- **AND** a controlled owner's removed selection SHALL remain untouched until that owner supplies a valid value

#### Scenario: Sibling actions and close remain independent controls

- **GIVEN** a tab with a tab-local action and/or close button
- **WHEN** the action or close control is activated
- **THEN** it SHALL remain a separately reachable control outside the tab trigger and outside `role="tablist"`,
  and SHALL NOT be a nested interactive descendant of `role="tab"`
- **AND** its own callback SHALL fire without selecting or changing the tab

#### Scenario: Panels, reorder, indicator, and handles keep their existing ownership

- **GIVEN** persistent panels, an `unmountOnHide` tab, drag reorder, and a selection indicator
- **WHEN** tabs switch, reorder, or resize
- **THEN** persistent panel instances SHALL remain mounted and `unmountOnHide` panels SHALL unmount while hidden
- **AND** reorder SHALL preserve panel identity and update the existing order callback
- **AND** the indicator SHALL continue measuring the complete tab item and the existing `TabsHandle` accesses
  SHALL remain valid for View Transitions
- **AND** bounded horizontal scrolling, Terminal palette tokens, and narrow Workspace containment SHALL remain intact

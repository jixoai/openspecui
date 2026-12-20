<!--
Orthogonal intents (created 2026-12-20 Asia/Shanghai):
1. Adopt the exact beta.26 Vercel UI SDK React Switch primitive for the shared settings/command-option switch state and native form semantics.
2. Preserve OpenSpecUI visual geometry, caller-owned checked state, callbacks, and existing consumer contracts.

Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
-->

## ADDED Requirements

### Requirement: Shared Switch Control Semantics

The shared Web `Switch` owner SHALL delegate generic on/off state, native form participation, and keyboard/focus
semantics to the admitted Vercel UI SDK React Switch primitive while retaining OpenSpecUI ownership of visual
geometry and tokens, caller-controlled checked state, callbacks, and domain authority. All consumers SHALL keep
their existing `checked`/`onCheckedChange` contract and existing id, name, required, disabled, readOnly, focus/blur,
and class props.

#### Scenario: Shared switch visuals and controlled callbacks remain compatible

- **GIVEN** an OpenSpecUI consumer rendering the shared `Switch` with a controlled `checked` value and
  `onCheckedChange` callback
- **WHEN** the switch renders and the user activates its button or wrapping label
- **THEN** the root button SHALL expose `role="switch"`, `type="button"`, and `aria-checked` matching the owner state
- **AND** the button SHALL keep the shared geometry classes and the thumb SHALL keep the shared translate classes
- **AND** the SDK SHALL emit only the component-level next checked value through `onCheckedChange`, leaving caller
  state and mutation authority with the consumer

#### Scenario: Native form participation and required validation

- **GIVEN** a shared Switch inside a native form with `name` and `required` props
- **WHEN** the switch is unchecked
- **THEN** a hidden native checkbox input SHALL carry the name and required state with `aria-hidden="true"`
- **AND** the form SHALL be invalid while the required switch is off and FormData SHALL omit the unchecked control
- **WHEN** the switch is turned on
- **THEN** the hidden checkbox and `aria-checked` SHALL agree and FormData SHALL include the checked value (default `"on"`)

#### Scenario: Keyboard, pointer, label, disabled, and read-only semantics

- **GIVEN** a focused shared Switch
- **WHEN** the user presses Space, clicks the switch, or activates its wrapping label
- **THEN** the switch SHALL toggle once through the existing callback
- **AND** pressing Enter SHALL submit the enclosing form without toggling the switch, matching the SDK switch contract
- **AND** a disabled switch SHALL expose native disabled and `aria-disabled` state without emitting changes
- **AND** a read-only switch SHALL remain focusable with `aria-readonly="true"` without emitting changes

#### Scenario: Existing consumers and narrow layouts remain intact

- **GIVEN** the Settings, translation settings, Archive modal, OPSX Verify, Terminal command form, and Spawn command
  configuration consumers
- **WHEN** the SDK-backed shared Switch renders in their existing rows, dialogs, labels, and forms
- **THEN** each consumer SHALL retain its checked state, id/label association, disabled/read-only guards, callbacks,
  visual placement, and narrow-container containment
- **AND** the beta.26 SDK pin rotation SHALL preserve existing Tabs semantics and the Web/App build boundaries

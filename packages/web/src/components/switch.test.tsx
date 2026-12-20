/**
 * Orthogonal intents (updated 2026-12-20 Asia/Shanghai):
 * 1. Prove the shared Switch preserves its button/thumb visuals, id, callbacks, and disabled/read-only guards.
 * 2. Prove native form participation: checked-only submission, required validity, focus/blur forwarding, and label activation.
 * 3. Delegate generic switch state semantics to the exact beta.26 UI SDK primitive without adding domain authority.
 *
 * Original request (2026-07-29): shared settings and command-option on/off control.
 * Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Switch } from './switch'

function SwitchHarness() {
  const [checked, setChecked] = useState(false)

  return (
    <>
      <Switch checked={checked} onCheckedChange={setChecked} ariaLabel="Enable option" />
      <div data-testid="switch-state">{String(checked)}</div>
    </>
  )
}

function FormSwitchHarness() {
  const [checked, setChecked] = useState(false)

  return (
    <form data-testid="switch-form">
      <Switch
        name="updates"
        required
        checked={checked}
        onCheckedChange={setChecked}
        ariaLabel="Enable updates"
      />
      <button type="submit">Save</button>
    </form>
  )
}

function LabelSwitchHarness({ onFocus, onBlur }: { onFocus?: () => void; onBlur?: () => void }) {
  const [checked, setChecked] = useState(false)

  return (
    <label data-testid="switch-label">
      Enable dark mode
      <Switch
        id="dark-mode-switch"
        checked={checked}
        onCheckedChange={setChecked}
        onFocus={onFocus}
        onBlur={onBlur}
        ariaLabel="Enable dark mode"
      />
    </label>
  )
}

describe('Switch', () => {
  afterEach(() => {
    cleanup()
  })

  it('updates checked state after toggling', () => {
    render(<SwitchHarness />)

    const trigger = screen.getByRole('switch', { name: 'Enable option' })

    expect(trigger).toHaveAttribute('aria-checked', 'false')

    fireEvent.click(trigger)

    expect(screen.getByTestId('switch-state').textContent).toBe('true')
    expect(trigger).toHaveAttribute('aria-checked', 'true')
  })

  it('renders the shared switch style', () => {
    render(<SwitchHarness />)

    const trigger = screen.getByRole('switch', { name: 'Enable option' })

    expect(trigger).toHaveAttribute('type', 'button')
    expect(trigger.className).toContain('h-6')
    expect(trigger.className).toContain('w-11')
    expect(trigger.className).toContain('rounded-full')
    expect(trigger.className).toContain('border')
    expect(trigger.firstElementChild?.className).toContain('translate-x-0')
    expect(trigger.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('emits one next value per activation and keeps controlled state unchanged without a parent update', () => {
    const onCheckedChange = vi.fn()
    const view = render(
      <>
        <label htmlFor="external-switch">External label</label>
        <Switch
          id="external-switch"
          checked={false}
          onCheckedChange={onCheckedChange}
          ariaLabel="External switch"
        />
      </>
    )

    const trigger = screen.getByRole('switch', { name: 'External switch' })
    const input = view.container.querySelector<HTMLInputElement>('input[type="checkbox"]')
    if (!input) throw new Error('Expected a native checkbox input for the switch')

    expect(trigger).toHaveAttribute('type', 'button')
    fireEvent.click(screen.getByText('External label'))

    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(trigger).toHaveAttribute('aria-checked', 'false')
    expect(input.checked).toBe(false)

    fireEvent.click(trigger)

    expect(onCheckedChange).toHaveBeenCalledTimes(2)
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    expect(trigger).toHaveAttribute('aria-checked', 'false')
    expect(input.checked).toBe(false)
  })

  it('participates in a native form with required validation and checked-only submission', () => {
    render(<FormSwitchHarness />)

    const trigger = screen.getByRole('switch', { name: 'Enable updates' })
    const form = screen.getByTestId('switch-form') as HTMLFormElement
    const input = form.querySelector<HTMLInputElement>('input[type="checkbox"]')
    if (!input) throw new Error('Expected a native checkbox input for the switch')
    const submit = screen.getByRole('button', { name: 'Save' })

    expect(input.name).toBe('updates')
    expect(input.required).toBe(true)
    expect(input.getAttribute('aria-hidden')).toBe('true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(form.checkValidity()).toBe(false)
    expect(new FormData(form).get('updates')).toBeNull()
    expect(form.querySelector('input[type="hidden"]')).toBeNull()
    expect(submit).toBeEnabled()

    fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-checked', 'true')
    expect(input.checked).toBe(true)
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get('updates')).toBe('on')

    fireEvent.click(trigger)

    expect(new FormData(form).get('updates')).toBeNull()
  })

  it('keeps readOnly switches focusable without invoking changes', () => {
    const onCheckedChange = vi.fn()
    render(
      <Switch checked readOnly onCheckedChange={onCheckedChange} ariaLabel="Read only option" />
    )

    const trigger = screen.getByRole('switch', { name: 'Read only option' })

    trigger.focus()
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-readonly', 'true')
    fireEvent.click(trigger)
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('blocks disabled toggles and exposes disabled semantics', () => {
    const onCheckedChange = vi.fn()
    render(
      <Switch
        checked={false}
        disabled
        onCheckedChange={onCheckedChange}
        ariaLabel="Disabled option"
      />
    )

    const trigger = screen.getByRole('switch', { name: 'Disabled option' })

    expect(trigger).toBeDisabled()
    expect(trigger).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(trigger)
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('keeps id, focus/blur callbacks, and label activation', () => {
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    render(<LabelSwitchHarness onFocus={onFocus} onBlur={onBlur} />)

    const trigger = screen.getByRole('switch', { name: 'Enable dark mode' })
    expect(trigger).toHaveAttribute('id', 'dark-mode-switch')

    trigger.focus()
    expect(onFocus).toHaveBeenCalledTimes(1)
    trigger.blur()
    expect(onBlur).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByTestId('switch-label'))
    expect(trigger).toHaveAttribute('aria-checked', 'true')
  })
})

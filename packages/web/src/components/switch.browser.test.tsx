/**
 * Orthogonal intents (updated 2026-12-20 Asia/Shanghai):
 * 1. Prove the SDK-backed Switch toggles from native keyboard and pointer activation in Chromium.
 * 2. Prove required form validity and checked-only FormData follow the real hidden checkbox.
 * 3. Prove label activation emits one toggle while the controlled owner remains authoritative.
 *
 * Owner acceptance boundary (2026-07-20): This is component evidence, not final browser walkthrough.
 * Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
 */
import '@testing-library/jest-dom/vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import '../index.css'
import { Switch } from './switch'

function BrowserSwitchHarness({
  required = false,
  name,
  onSubmit,
  onChange,
}: {
  required?: boolean
  name?: string
  onSubmit?: () => void
  onChange?: (checked: boolean) => void
}) {
  const [checked, setChecked] = useState(false)

  return (
    <form
      data-testid="switch-form"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.()
      }}
    >
      <label data-testid="switch-label">
        Enable updates
        <Switch
          name={name}
          required={required}
          checked={checked}
          onCheckedChange={(next) => {
            onChange?.(next)
            setChecked(next)
          }}
          ariaLabel="Enable updates"
        />
      </label>
      <output data-testid="switch-state">{String(checked)}</output>
    </form>
  )
}

afterEach(() => {
  cleanup()
})

describe('Switch browser boundary', () => {
  it('toggles once with native Space, emits one callback, and syncs the hidden checkbox', async () => {
    const onChange = vi.fn()
    const view = render(<BrowserSwitchHarness name="updates" onChange={onChange} />)
    const trigger = view.getByRole('switch', { name: 'Enable updates' })
    const input = view.container.querySelector('input[type="checkbox"]')
    if (!input) throw new Error('Expected a native checkbox input for the switch')

    expect(trigger).toHaveAttribute('type', 'button')
    trigger.focus()
    await userEvent.keyboard('{Space}')

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledWith(true)
      expect(trigger).toHaveAttribute('aria-checked', 'true')
      expect(view.getByTestId('switch-state')).toHaveTextContent('true')
      expect(input).toBeChecked()
      expect(new FormData(view.getByTestId('switch-form') as HTMLFormElement).get('updates')).toBe(
        'on'
      )
    })
  })

  it('blocks required form validity until the switch is on, toggles once by label, and lets Enter submit without toggling', async () => {
    const onSubmit = vi.fn()
    const onChange = vi.fn()
    const view = render(
      <BrowserSwitchHarness required name="updates" onSubmit={onSubmit} onChange={onChange} />
    )
    const trigger = view.getByRole('switch', { name: 'Enable updates' })
    const form = view.getByTestId('switch-form') as HTMLFormElement

    expect(form.checkValidity()).toBe(false)
    expect(new FormData(form).get('updates')).toBeNull()

    view.getByTestId('switch-label').click()

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledWith(true)
      expect(trigger).toHaveAttribute('aria-checked', 'true')
      expect(form.checkValidity()).toBe(true)
      expect(new FormData(form).get('updates')).toBe('on')
    })

    trigger.focus()
    await userEvent.keyboard('{Enter}')

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(trigger).toHaveAttribute('aria-checked', 'true')
      expect(new FormData(form).get('updates')).toBe('on')
    })

    await userEvent.keyboard('{Space}')

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(2)
      expect(onChange).toHaveBeenLastCalledWith(false)
      expect(trigger).toHaveAttribute('aria-checked', 'false')
      expect(form.checkValidity()).toBe(false)
      expect(new FormData(form).get('updates')).toBeNull()
    })
  })
})

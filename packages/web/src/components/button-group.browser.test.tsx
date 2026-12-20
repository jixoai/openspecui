/**
 * Orthogonal intents (updated 2026-12-20 Asia/Shanghai):
 * 1. Prove the SDK-backed ButtonGroup exposes a named toggle group with one roving tab stop in Chromium.
 * 2. Prove arrow focus never changes selection while native Space/Enter and pointer activation emit one owner callback.
 * 3. Prove disabled options remain inert, active re-clicks do not re-emit, and Tooltip content stays reachable.
 *
 * Owner acceptance boundary (2026-07-20): This is component evidence, not final browser walkthrough.
 * Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
 */
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import '../index.css'
import { ButtonGroup, type ButtonGroupOption } from './button-group'

type ViewMode = 'main' | 'bottom' | 'off'

const VIEW_MODE_OPTIONS = [
  { value: 'main', label: 'Main' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'off', label: 'Off' },
] satisfies readonly ButtonGroupOption<ViewMode>[]

function ControlledGroup({
  initialValue = 'main',
  disabledValue,
  onChange,
}: {
  initialValue?: ViewMode
  disabledValue?: ViewMode
  onChange?: (value: ViewMode) => void
}) {
  const [value, setValue] = useState<ViewMode>(initialValue)

  return (
    <div style={{ width: 220 }}>
      <ButtonGroup<ViewMode>
        ariaLabel="View mode"
        value={value}
        onChange={(next) => {
          onChange?.(next)
          setValue(next)
        }}
        options={VIEW_MODE_OPTIONS.map((option) =>
          option.value === disabledValue ? { ...option, disabled: true } : option
        )}
      />
      <output data-testid="selected-view">{value}</output>
    </div>
  )
}

function IconGroup() {
  return (
    <ButtonGroup<ViewMode>
      ariaLabel="Icon view"
      value="main"
      onChange={vi.fn()}
      presentation="icon-only"
      options={[
        {
          value: 'main',
          label: 'Main',
          icon: (
            <span aria-hidden="true" data-testid="main-icon">
              M
            </span>
          ),
          ariaLabel: 'Main',
          tooltip: 'Main view',
        },
        {
          value: 'bottom',
          label: 'Bottom',
          icon: (
            <span aria-hidden="true" data-testid="bottom-icon">
              B
            </span>
          ),
          ariaLabel: 'Bottom',
          tooltip: 'Bottom is unavailable',
          disabled: true,
        },
      ]}
    />
  )
}

afterEach(() => {
  cleanup()
})

describe('ButtonGroup browser boundary', () => {
  it('keeps arrow focus separate from selection and activates with Space and Enter', async () => {
    const onChange = vi.fn()
    const view = render(<ControlledGroup onChange={onChange} />)
    const group = view.getByRole('group', { name: 'View mode' })
    const main = view.getByRole('button', { name: 'Main' })
    const bottom = view.getByRole('button', { name: 'Bottom' })
    const off = view.getByRole('button', { name: 'Off' })

    expect(group).toBeInTheDocument()
    expect(main).toHaveAttribute('aria-pressed', 'true')
    expect(main).toHaveAttribute('tabindex', '0')
    expect(bottom).toHaveAttribute('tabindex', '-1')
    expect(off).toHaveAttribute('tabindex', '-1')

    main.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(bottom).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(off).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(main).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
    expect(view.getByTestId('selected-view')).toHaveTextContent('main')

    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard('{Space}')
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenLastCalledWith('bottom')
      expect(bottom).toHaveAttribute('aria-pressed', 'true')
      expect(main).toHaveAttribute('aria-pressed', 'false')
      expect(view.getByTestId('selected-view')).toHaveTextContent('bottom')
    })

    off.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(2)
      expect(onChange).toHaveBeenLastCalledWith('off')
      expect(off).toHaveAttribute('aria-pressed', 'true')
      expect(view.getByTestId('selected-view')).toHaveTextContent('off')
    })
  })

  it('ignores disabled options, keeps them arrow-reachable, and suppresses active re-click callbacks', async () => {
    const onChange = vi.fn()
    const view = render(<ControlledGroup disabledValue="bottom" onChange={onChange} />)
    const main = view.getByRole('button', { name: 'Main' })
    const bottom = view.getByRole('button', { name: 'Bottom' })
    const off = view.getByRole('button', { name: 'Off' })

    expect(bottom).toHaveAttribute('aria-disabled', 'true')
    expect(bottom).not.toHaveAttribute('disabled')
    expect(bottom.parentElement?.tagName).toBe('SPAN')
    fireEvent.click(bottom)
    expect(onChange).not.toHaveBeenCalled()
    expect(main).toHaveAttribute('aria-pressed', 'true')

    main.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(bottom).toHaveFocus()
    await userEvent.keyboard('{Space}')
    expect(onChange).not.toHaveBeenCalled()
    expect(view.getByTestId('selected-view')).toHaveTextContent('main')

    await userEvent.keyboard('{ArrowRight}')
    expect(off).toHaveFocus()
    await userEvent.keyboard('{Space}')
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledWith('off')
      expect(off).toHaveAttribute('aria-pressed', 'true')
    })

    await userEvent.click(off)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(off).toHaveAttribute('aria-pressed', 'true')
  })

  it('preserves icon-only names, disabled Tooltips, and narrow containment classes', async () => {
    const view = render(<IconGroup />)
    const main = view.getByRole('button', { name: 'Main' })
    const bottom = view.getByRole('button', { name: 'Bottom' })
    const group = view.getByRole('group', { name: 'Icon view' })

    expect(main).toHaveAttribute('title', 'Main')
    expect(bottom).toHaveAttribute('title', 'Bottom')
    expect(main.querySelector('[data-testid="main-icon"]')).toBeTruthy()
    expect(group.className).toContain('max-w-full')
    expect(group.className).toContain('overflow-hidden')

    await userEvent.hover(main)
    await waitFor(() => {
      expect(view.getByText('Main view')).toBeInTheDocument()
    })

    const disabledTrigger = bottom.parentElement
    expect(disabledTrigger?.tagName).toBe('SPAN')
    if (disabledTrigger) {
      await userEvent.hover(disabledTrigger)
    }
    await waitFor(() => {
      expect(view.getByText('Bottom is unavailable')).toBeInTheDocument()
    })
  })
})

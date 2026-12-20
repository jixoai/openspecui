/**
 * Orthogonal intents (updated 2026-12-20 Asia/Shanghai):
 * 1. Prove the shared ButtonGroup preserves controlled selection, visual tone, icon-only labels, and Tooltip behavior.
 * 2. Prove the SDK-backed group exposes a named toggle group with roving focus and disabled-option guards.
 * 3. Keep caller-owned value/onChange authority while rejecting redundant same-value emissions.
 *
 * Original request (2026-07-29): shared segmented button controls for Settings and Config.
 * Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ButtonGroup, type ButtonGroupOption } from './button-group'

type DocumentMode = 'read' | 'edit' | 'preview'

const DOCUMENT_MODE_OPTIONS = [
  { value: 'read', label: 'Read' },
  { value: 'edit', label: 'Edit' },
  { value: 'preview', label: 'Preview' },
] satisfies readonly ButtonGroupOption<DocumentMode>[]

function ControlledButtonGroup({
  onChange,
  disabledEdit = false,
}: {
  onChange?: (value: DocumentMode) => void
  disabledEdit?: boolean
}) {
  const [value, setValue] = useState<DocumentMode>('read')

  return (
    <>
      <ButtonGroup<DocumentMode>
        ariaLabel="Document mode"
        value={value}
        onChange={(next) => {
          setValue(next)
          onChange?.(next)
        }}
        options={DOCUMENT_MODE_OPTIONS.map((option) =>
          option.value === 'edit' && disabledEdit ? { ...option, disabled: true } : option
        )}
      />
      <output data-testid="selected-mode">{value}</output>
    </>
  )
}

afterEach(cleanup)

describe('ButtonGroup', () => {
  it('exposes a named group and keeps controlled selection on the caller path', () => {
    const onChange = vi.fn()
    render(<ControlledButtonGroup onChange={onChange} />)

    const group = screen.getByRole('group', { name: 'Document mode' })
    const read = screen.getByRole('button', { name: 'Read' })
    const edit = screen.getByRole('button', { name: 'Edit' })
    const preview = screen.getByRole('button', { name: 'Preview' })

    expect(group.getAttribute('role')).toBe('group')
    expect(read.getAttribute('type')).toBe('button')
    expect(read.getAttribute('aria-pressed')).toBe('true')
    expect(edit.getAttribute('aria-pressed')).toBe('false')
    expect(preview.getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(edit)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('edit')
    expect(screen.getByTestId('selected-mode').textContent).toBe('edit')
    expect(edit.getAttribute('aria-pressed')).toBe('true')
    expect(read.getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(edit)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(edit.getAttribute('aria-pressed')).toBe('true')
  })

  it('keeps the owner value authoritative when a controlled update is refused', () => {
    const onChange = vi.fn()
    render(
      <ButtonGroup<DocumentMode>
        ariaLabel="Document mode"
        value="read"
        onChange={onChange}
        options={DOCUMENT_MODE_OPTIONS}
      />
    )

    const read = screen.getByRole('button', { name: 'Read' })
    const edit = screen.getByRole('button', { name: 'Edit' })
    fireEvent.click(edit)

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('edit')
    expect(read.getAttribute('aria-pressed')).toBe('true')
    expect(edit.getAttribute('aria-pressed')).toBe('false')
  })

  it('uses one roving tab stop and moves focus with arrows without changing value', () => {
    const onChange = vi.fn()
    render(<ControlledButtonGroup onChange={onChange} />)

    const read = screen.getByRole('button', { name: 'Read' })
    const edit = screen.getByRole('button', { name: 'Edit' })
    const preview = screen.getByRole('button', { name: 'Preview' })

    expect(read.getAttribute('tabindex')).toBe('0')
    expect(edit.getAttribute('tabindex')).toBe('-1')
    expect(preview.getAttribute('tabindex')).toBe('-1')

    read.focus()
    fireEvent.keyDown(read, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(edit)
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('selected-mode').textContent).toBe('read')

    fireEvent.keyDown(edit, { key: 'End' })
    expect(document.activeElement).toBe(preview)
    fireEvent.keyDown(preview, { key: 'Home' })
    expect(document.activeElement).toBe(read)
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('selected-mode').textContent).toBe('read')
  })

  it('keeps disabled options focusable in the group but ignores presses', () => {
    const onChange = vi.fn()
    render(<ControlledButtonGroup onChange={onChange} disabledEdit />)

    const edit = screen.getByRole('button', { name: 'Edit' })
    expect(edit.getAttribute('aria-disabled')).toBe('true')
    expect(edit.hasAttribute('disabled')).toBe(false)
    expect(edit.getAttribute('data-disabled')).toBe('')

    fireEvent.click(edit)
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('selected-mode').textContent).toBe('read')
  })

  it('preserves icon-only names, titles, terminal tone classes, and Tooltip content', async () => {
    const onChange = vi.fn()
    render(
      <ButtonGroup<DocumentMode>
        ariaLabel="Document view"
        value="read"
        onChange={onChange}
        presentation="icon-only"
        tone="terminal"
        className="custom-group-class"
        options={[
          {
            value: 'read',
            label: 'Read',
            icon: <span data-testid="read-icon">R</span>,
            ariaLabel: 'Read',
            tooltip: 'Read view',
          },
          {
            value: 'edit',
            label: 'Edit',
            icon: <span data-testid="edit-icon">E</span>,
            ariaLabel: 'Edit',
            tooltip: 'Edit is unavailable',
            disabled: true,
          },
        ]}
      />
    )

    const group = screen.getByRole('group', { name: 'Document view' })
    expect(group.className).toContain('border-terminal-foreground/25')
    expect(group.className).toContain('bg-terminal/70')
    expect(group.className).toContain('custom-group-class')

    const read = screen.getByRole('button', { name: 'Read' })
    const edit = screen.getByRole('button', { name: 'Edit' })
    expect(read.getAttribute('title')).toBe('Read')
    expect(read.getAttribute('aria-label')).toBe('Read')
    expect(read.querySelector('[data-testid="read-icon"]')).toBeTruthy()
    expect(screen.queryByText('Read')).toBeNull()
    expect(edit.className).toContain('cursor-not-allowed')
    expect(edit.className).toContain('opacity-50')

    fireEvent.focus(read)
    expect(await screen.findByText('Read view')).toBeTruthy()
  })

  it('keeps disabled option Tooltips reachable through the disabled trigger wrapper', async () => {
    render(
      <ButtonGroup<DocumentMode>
        ariaLabel="Document view"
        value="read"
        onChange={vi.fn()}
        options={[
          {
            value: 'read',
            label: 'Read',
            tooltip: 'Read view',
          },
          {
            value: 'edit',
            label: 'Edit',
            tooltip: 'Edit is unavailable',
            disabled: true,
          },
        ]}
      />
    )

    const edit = screen.getByRole('button', { name: 'Edit' })
    expect(edit.parentElement?.tagName).toBe('SPAN')
    if (edit.parentElement) {
      fireEvent.mouseEnter(edit.parentElement)
      fireEvent.mouseMove(edit.parentElement, { clientX: 4, clientY: 4 })
    }
    expect(await screen.findByText('Edit is unavailable')).toBeTruthy()
  })

  it('renders icon-label content and the default card tone', () => {
    render(
      <ButtonGroup<DocumentMode>
        ariaLabel="Document view"
        value="edit"
        onChange={vi.fn()}
        presentation="icon-label"
        options={[
          {
            value: 'read',
            label: 'Read',
            icon: (
              <span data-testid="read-icon" aria-hidden="true">
                R
              </span>
            ),
          },
          {
            value: 'edit',
            label: 'Edit',
            icon: (
              <span data-testid="edit-icon" aria-hidden="true">
                E
              </span>
            ),
          },
        ]}
      />
    )

    const group = screen.getByRole('group', { name: 'Document view' })
    expect(group.className).toContain('border-border')
    expect(group.className).toContain('bg-card')
    expect(
      screen.getByRole('button', { name: 'Read' }).querySelector('[data-testid="read-icon"]')
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Read' }).textContent).toBe('RRead')
    expect(screen.getByRole('button', { name: 'Edit' }).getAttribute('aria-pressed')).toBe('true')
  })
})

/**
 * Orthogonal intents (updated 2026-12-15 Asia/Shanghai):
 * 1. Prove the SDK-backed Tabs widget exposes tablist and panel semantics in Chromium.
 * 2. Prove manual activation keeps arrow focus separate from route-level selection.
 * 3. Prove native Enter and Space activate tabs, including re-activating the selected tab once per press.
 * 4. Prove a tab-local close control activates once by keyboard without selecting its tab.
 *
 * Owner acceptance boundary (2026-07-20): This is component evidence, not final browser walkthrough.
 */
import '@testing-library/jest-dom/vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import '../index.css'
import { Tabs, type Tab } from './tabs'

const tabs: Tab[] = [
  { id: 'a', label: 'Alpha', content: <div>Alpha content</div> },
  { id: 'b', label: 'Beta', content: <div>Beta content</div> },
  { id: 'c', label: 'Gamma', content: <div>Gamma content</div> },
]

afterEach(() => {
  cleanup()
})

describe('Tabs browser keyboard boundary', () => {
  it('keeps arrow focus manual while preserving tab and panel linkage', async () => {
    const onTabChange = vi.fn()
    const view = render(<Tabs tabs={tabs} selectedTab="a" onTabChange={onTabChange} />)
    const alpha = view.getByRole('tab', { name: 'Alpha' })
    const beta = view.getByRole('tab', { name: 'Beta' })
    const gamma = view.getByRole('tab', { name: 'Gamma' })

    alpha.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(beta).toHaveFocus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(alpha).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(beta).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(gamma).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(alpha).toHaveFocus()
    expect(onTabChange).not.toHaveBeenCalled()
    expect(view.getByRole('tablist', { name: 'OpenSpecUI tabs' })).toBeTruthy()
    expect(alpha).toHaveAttribute('aria-controls')
    const panelId = alpha.getAttribute('aria-controls')
    expect(panelId).not.toBeNull()
    expect(view.container.querySelector(`[role="tabpanel"][id="${panelId}"]`)).not.toBeNull()
  })

  it('activates a focused tab with Enter', async () => {
    const onTabChange = vi.fn()
    const view = render(<Tabs tabs={tabs} onTabChange={onTabChange} />)
    const beta = view.getByRole('tab', { name: 'Beta' })

    beta.focus()
    await userEvent.keyboard('{Enter}')

    await waitFor(() => {
      expect(onTabChange).toHaveBeenCalledTimes(1)
      expect(onTabChange).toHaveBeenCalledWith('b')
      expect(view.container.querySelector('[role="tab"][aria-selected="true"]')).toHaveTextContent(
        'Beta'
      )
    })
  })

  it('activates a focused tab with Space', async () => {
    const onTabChange = vi.fn()
    const view = render(<Tabs tabs={tabs} onTabChange={onTabChange} />)
    const gamma = view.getByRole('tab', { name: 'Gamma' })

    gamma.focus()
    await userEvent.keyboard('{Space}')

    await waitFor(() => {
      expect(onTabChange).toHaveBeenCalledTimes(1)
      expect(onTabChange).toHaveBeenCalledWith('c')
      expect(view.container.querySelector('[role="tab"][aria-selected="true"]')).toHaveTextContent(
        'Gamma'
      )
    })
  })

  it('re-activates the selected tab once per native keyboard press', async () => {
    const onTabChange = vi.fn()
    const view = render(<Tabs tabs={tabs} selectedTab="a" onTabChange={onTabChange} />)
    const alpha = view.getByRole('tab', { name: 'Alpha' })

    alpha.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => {
      expect(onTabChange).toHaveBeenCalledTimes(1)
      expect(onTabChange).toHaveBeenLastCalledWith('a')
    })

    await userEvent.keyboard('{Space}')
    await waitFor(() => {
      expect(onTabChange).toHaveBeenCalledTimes(2)
      expect(onTabChange).toHaveBeenLastCalledWith('a')
    })
    expect(alpha).toHaveAttribute('aria-selected', 'true')
  })

  it('activates a tab-local close control once by keyboard without selecting its tab', async () => {
    const onTabChange = vi.fn()
    const onTabClose = vi.fn()
    const view = render(
      <Tabs
        tabs={[
          { id: 'a', label: 'Alpha', content: <div>Alpha content</div> },
          {
            id: 'b',
            label: 'Beta',
            title: 'Beta',
            closable: true,
            closeButtonVisibility: 'always',
            content: <div>Beta content</div>,
          },
        ]}
        selectedTab="a"
        onTabChange={onTabChange}
        onTabClose={onTabClose}
      />
    )
    const close = view.getByRole('button', { name: 'Close Beta' })

    close.focus()
    await userEvent.keyboard('{Enter}')

    await waitFor(() => {
      expect(onTabClose).toHaveBeenCalledTimes(1)
      expect(onTabClose).toHaveBeenCalledWith('b')
    })
    expect(onTabChange).not.toHaveBeenCalled()
    expect(view.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true')
  })
})

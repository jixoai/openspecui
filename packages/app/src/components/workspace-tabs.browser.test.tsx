/**
 * Orthogonal intents (updated 2026-12-15 Asia/Shanghai):
 * 1. Prove the Workspace tab surface contains narrow-width overflow in its internal strip.
 * 2. Prove the SDK-backed tab trigger, browser action, and close remain separate native controls in Chromium.
 * 3. Prove the selected-tab surface cannot paint over its foreground content and hidden Workspace iframes stay mounted while display:none.
 * 4. Prove Home is content-sized and inactive color fills the complete tab item.
 * 5. Prove the tab strip cannot scroll vertically and Close has stable hover-only chrome.
 *
 * Owner correction (2026-07-31): "Workspaces-tabs-bar 的背景色和前景色有问题"
 * Owner correction (2026-07-31): Close uses hover-only chrome and the tab strip never scrolls vertically.
 * Owner acceptance boundary (2026-07-20): This is component evidence, not final App walkthrough.
 */
import { TerminalTabs } from '@openspecui/web-src/components/terminal/terminal-tabs'
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import '../index.css'
import { WorkspaceTabBrowserAction } from './workspace-tab-browser-action'

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 720)
})

describe('Workspace tabs browser boundary', () => {
  it('keeps a 320px surface page-contained while the tab strip owns inline overflow', async () => {
    await page.viewport(320, 720)
    const open = vi.fn()
    const close = vi.fn()
    const view = render(
      <main
        data-testid="workspace-surface"
        className="hosted-shell-root flex h-48 w-full min-w-0 overflow-hidden"
      >
        <TerminalTabs
          className="hosted-shell-tabs h-full min-w-0"
          selectedTab="workspace-home"
          onTabClose={close}
          tabs={[
            {
              id: 'workspace-home',
              label: <span>Home</span>,
              closable: false,
              content: <div>Home content</div>,
            },
            ...['a', 'b', 'c'].map((id) => ({
              id,
              label: <span className="min-w-0 truncate">Workspace {id.toUpperCase()}</span>,
              closable: true,
              closeButtonVisibility: 'always' as const,
              content: <div>Workspace {id} content</div>,
            })),
          ]}
          actions={
            <WorkspaceTabBrowserAction
              label="Workspace A"
              workspaceId="workspace-a"
              pending={false}
              onOpen={open}
            />
          }
        />
      </main>
    )

    const surface = view.getByTestId('workspace-surface')
    const strip = view.container.querySelector<HTMLElement>('.tabs-button')
    expect(strip).not.toBeNull()
    expect(surface.scrollWidth).toBeLessThanOrEqual(surface.clientWidth)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    expect(strip!.scrollWidth).toBeGreaterThan(strip!.clientWidth)
    expect(strip!.scrollHeight).toBeLessThanOrEqual(strip!.clientHeight)
    strip!.scrollTop = 12
    expect(strip!.scrollTop).toBe(0)

    const homeItem = view.container.querySelector<HTMLElement>(
      '[data-tab-item="true"][data-tab-id="workspace-home"]'
    )
    const item = view.container.querySelector<HTMLElement>(
      '[data-tab-item="true"][data-tab-id="a"]'
    )
    expect(homeItem).not.toBeNull()
    expect(item).not.toBeNull()
    expect(homeItem!.getBoundingClientRect().width).toBeLessThan(
      item!.getBoundingClientRect().width
    )
    const selectionIndicator = view.container.querySelector<HTMLElement>(
      '[data-tabs-selection-indicator="true"]'
    )
    expect(selectionIndicator).not.toBeNull()
    expect(Number(getComputedStyle(item!).zIndex)).toBeGreaterThan(
      Number(getComputedStyle(selectionIndicator!.parentElement!).zIndex)
    )
    const inactiveInner = item!.querySelector<HTMLElement>('[data-tabs-button-inner="true"]')
    expect(getComputedStyle(item!).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(inactiveInner!).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    const items = view.container.querySelectorAll<HTMLElement>('[data-tab-item="true"]')
    expect(items).toHaveLength(4)
    expect(within(item!).getAllByRole('tab')).toHaveLength(1)
    expect(within(item!).queryAllByRole('button')).toHaveLength(0)
    const closeButton = view.getByRole('button', { name: 'Close a' })
    const tab = within(item!).getByRole('tab', { name: 'Workspace A' })
    expect(closeButton.closest('[role="tab"]')).toBeNull()
    expect(closeButton.closest('[role="tablist"]')).toBeNull()
    expect(closeButton.closest('[data-tab-item="true"]')).toBeNull()
    expect(tab.contains(closeButton)).toBe(false)
    const itemRect = item!.getBoundingClientRect()
    const closeRect = closeButton.getBoundingClientRect()
    expect(closeRect.left).toBeGreaterThanOrEqual(itemRect.left)
    expect(closeRect.right).toBeLessThanOrEqual(itemRect.right + 1)
    expect(closeRect.top).toBeGreaterThanOrEqual(itemRect.top - 1)
    expect(closeRect.bottom).toBeLessThanOrEqual(itemRect.bottom + 1)
    const closeStyle = getComputedStyle(closeButton)
    expect(closeStyle.backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(closeStyle.width).toBe('23px')
    expect(closeStyle.height).toBe('24px')
    expect(closeStyle.alignSelf).toBe('center')
    expect(closeStyle.borderTopLeftRadius).toBe('6px')
    expect(closeStyle.borderTopRightRadius).toBe('0px')
    await page.getByRole('button', { name: 'Close a' }).hover()
    expect(getComputedStyle(closeButton).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(
      view.container.querySelector('[data-tabs-actions="true"] [data-workspace-browser-action]')
    ).toBeTruthy()
  })

  it('keeps hidden Workspace iframe nodes and documents mounted while removing them from hit testing', async () => {
    function WorkspaceIframeHarness() {
      const [selectedTab, setSelectedTab] = useState('a')

      return (
        <main className="hosted-shell-root flex h-48 w-full min-w-0 overflow-hidden">
          <TerminalTabs
            className="hosted-shell-tabs h-full min-w-0"
            selectedTab={selectedTab}
            onTabChange={setSelectedTab}
            tabs={[
              {
                id: 'a',
                label: 'Workspace A',
                content: (
                  <iframe
                    title="Workspace A frame"
                    srcDoc="<p id='frame-a'>A frame</p>"
                    className="h-full w-full"
                  />
                ),
              },
              {
                id: 'b',
                label: 'Workspace B',
                content: (
                  <iframe
                    title="Workspace B frame"
                    srcDoc="<p id='frame-b'>B frame</p>"
                    className="h-full w-full"
                  />
                ),
              },
            ]}
          />
        </main>
      )
    }

    const view = render(<WorkspaceIframeHarness />)
    const frameA = view.getByTitle('Workspace A frame') as HTMLIFrameElement
    const frameB = view.getByTitle('Workspace B frame') as HTMLIFrameElement

    await waitFor(() => {
      expect(frameA.contentDocument?.getElementById('frame-a')?.textContent).toBe('A frame')
      expect(frameB.contentDocument?.getElementById('frame-b')?.textContent).toBe('B frame')
    })

    const documentA = frameA.contentDocument
    const documentB = frameB.contentDocument
    const panelA = frameA.closest<HTMLElement>('[data-tab-panel]')
    const panelB = frameB.closest<HTMLElement>('[data-tab-panel]')
    expect(panelA).not.toBeNull()
    expect(panelB).not.toBeNull()
    expect(getComputedStyle(panelA!).display).not.toBe('none')
    expect(getComputedStyle(panelB!).display).toBe('none')

    fireEvent.click(view.getByRole('tab', { name: 'Workspace B' }))

    await waitFor(() => {
      expect(view.getByRole('tab', { name: 'Workspace B' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
    })

    expect(view.getByTitle('Workspace A frame')).toBe(frameA)
    expect(view.getByTitle('Workspace B frame')).toBe(frameB)
    expect(frameA.contentDocument).toBe(documentA)
    expect(frameB.contentDocument).toBe(documentB)
    expect(getComputedStyle(panelA!).display).toBe('none')
    expect(getComputedStyle(panelB!).display).not.toBe('none')
    expect(frameA.getBoundingClientRect().width).toBe(0)
  })
})

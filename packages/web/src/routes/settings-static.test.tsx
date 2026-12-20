/**
 * Orthogonal intents (updated 2026-12-20 Asia/Shanghai):
 * 1. Prove the static Settings appearance owner renders the SDK-backed ButtonGroup with a named Theme toggle group.
 * 2. Keep static theme selection controlled by the existing local theme state without live mutation authority.
 *
 * Original request: static Settings keeps a usable appearance surface.
 * Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SettingsStatic } from './settings-static'

vi.mock('@/lib/theme', () => ({
  applyTheme: vi.fn(),
  getStoredTheme: () => 'light',
  persistTheme: vi.fn(),
}))

afterEach(cleanup)

describe('SettingsStatic', () => {
  it('renders the static Theme selector as a named toggle group', () => {
    render(<SettingsStatic />)

    const group = screen.getByRole('group', { name: 'Theme' })
    const light = screen.getByRole('button', { name: /Light/ })
    const dark = screen.getByRole('button', { name: /Dark/ })
    const system = screen.getByRole('button', { name: /System/ })

    expect(group.getAttribute('role')).toBe('group')
    expect(light.getAttribute('aria-pressed')).toBe('true')
    expect(dark.getAttribute('aria-pressed')).toBe('false')
    expect(system.getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(dark)

    expect(dark.getAttribute('aria-pressed')).toBe('true')
    expect(light.getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeTruthy()
  })
})

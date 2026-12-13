/**
 * Orthogonal intents (updated 2026-08-01 Asia/Shanghai):
 * 1. Lock neutral Project Binding inspection for valid and malformed declarations.
 * 2. Prove binding updates preserve unrelated OpenSpec configuration and comments.
 * 3. Classify machine `defaultStore` without inventing registry or effective-root truth.
 *
 * Original request (2026-07-15): "Project Binding edits store and references without becoming an ambiguous YAML editor."
 */
import { describe, expect, it } from 'vitest'
import {
  inspectEnvironmentDefaultStore,
  inspectProjectBinding,
  updateProjectBindingContent,
} from './planning-config.js'

describe('Environment default Store config', () => {
  it('distinguishes absent, configured, and invalid authored values', () => {
    expect(inspectEnvironmentDefaultStore({ profile: 'core' })).toEqual({
      state: 'absent',
      id: null,
    })
    expect(inspectEnvironmentDefaultStore({ defaultStore: 'team-plans' })).toEqual({
      state: 'configured',
      id: 'team-plans',
    })
    expect(inspectEnvironmentDefaultStore({ defaultStore: 42 })).toEqual({
      state: 'invalid',
      id: null,
      value: 42,
    })
    expect(inspectEnvironmentDefaultStore({ defaultStore: '' })).toEqual({
      state: 'invalid',
      id: null,
      value: '',
    })
  })
})

describe('Project Binding config', () => {
  it('keeps authored Store and Reference declarations distinct from effective Root Context', () => {
    expect(
      inspectProjectBinding(`
schema: spec-driven
store: shared
references:
  - platform
  - id: design-system
    remote: https://example.test/design-system.git
`)
    ).toEqual({
      store: { state: 'declared', id: 'shared', checkout: 'shared' },
      references: {
        state: 'declared',
        entries: [
          { id: 'platform' },
          { id: 'design-system', remote: 'https://example.test/design-system.git' },
        ],
      },
      diagnostics: [],
    })
  })

  it('reports malformed declarations without fabricating effective values', () => {
    expect(
      inspectProjectBinding(`
store:
  - shared
references:
  - id: valid
  - id: broken
    remote: 42
  - false
`)
    ).toEqual({
      store: { state: 'invalid', id: null },
      references: { state: 'invalid', entries: [{ id: 'valid' }] },
      diagnostics: [
        expect.objectContaining({ code: 'store-not-id-or-map' }),
        expect.objectContaining({ code: 'reference-entry-invalid' }),
      ],
    })
  })

  it('updates only binding fields and preserves comments, schema, context, and rules', () => {
    const updated = updateProjectBindingContent(
      `# planning policy
schema: custom
context: keep me
rules:
  proposal:
    - keep this rule
store: old
references:
  - old-reference
`,
      {
        store: 'shared',
        references: [
          { id: 'platform' },
          { id: 'design-system', remote: 'https://example.test/design-system.git' },
        ],
      }
    )

    expect(updated).toContain('# planning policy')
    expect(updated).toContain('schema: custom')
    expect(updated).toContain('context: keep me')
    expect(updated).toContain('keep this rule')
    expect(inspectProjectBinding(updated)).toMatchObject({
      store: { state: 'declared', id: 'shared', checkout: 'shared' },
      references: {
        state: 'declared',
        entries: [
          { id: 'platform' },
          { id: 'design-system', remote: 'https://example.test/design-system.git' },
        ],
      },
    })
  })

  it('removes binding fields without deleting active-root configuration', () => {
    const updated = updateProjectBindingContent(
      'schema: spec-driven\nstore: shared\nreferences: [platform]\n',
      { store: null, references: null }
    )

    expect(updated).toContain('schema: spec-driven')
    expect(updated).not.toContain('store:')
    expect(updated).not.toContain('references:')
  })

  it('never treats machine defaultStore as the project store declaration', () => {
    const source = 'schema: spec-driven\ndefaultStore: machine-fallback\n'

    expect(inspectProjectBinding(source).store).toEqual({ state: 'absent', id: null })
    const updated = updateProjectBindingContent(source, { store: 'project-store' })
    expect(updated).toContain('defaultStore: machine-fallback')
    expect(inspectProjectBinding(updated).store).toEqual({
      state: 'declared',
      checkout: 'shared',
      id: 'project-store',
    })
  })
  it('reads the OpenSpec 2.4 store map form with its checkout kind', () => {
    const source =
      'schema: spec-driven\nstore:\n  id: platform\n  checkout: dedicated\nreferences: [platform]\n'

    const binding = inspectProjectBinding(source)
    expect(binding.store).toEqual({
      state: 'declared',
      id: 'platform',
      checkout: 'dedicated',
    })
    expect(binding.diagnostics).toEqual([])
  })

  it('treats a store map without checkout as the shared default', () => {
    expect(inspectProjectBinding('store:\n  id: platform\n').store).toEqual({
      state: 'declared',
      id: 'platform',
      checkout: 'shared',
    })
  })

  it('rejects a store shape that is neither the id nor the strict map', () => {
    for (const source of [
      'store: []\n',
      'store:\n  id: platform\n  checkout: pinned\n',
      'store:\n  id: platform\n  extra: 1\n',
      'store:\n  checkout: dedicated\n',
    ]) {
      const binding = inspectProjectBinding(source)
      expect(binding.store).toEqual({ state: 'invalid', id: null })
      expect(binding.diagnostics).toEqual([
        expect.objectContaining({ code: 'store-not-id-or-map' }),
      ])
    }
  })

  it('does not flatten a declared dedicated checkout when the id is re-saved', () => {
    // The regression this guards: a bare-id update wrote `store: <id>` over the map form, so a user
    // saving any unrelated Project Binding edit silently dropped the checkout request.
    const source = 'schema: spec-driven\nstore:\n  id: platform\n  checkout: dedicated\n'
    const updated = updateProjectBindingContent(source, { store: 'platform' })

    expect(inspectProjectBinding(updated).store).toEqual({
      state: 'declared',
      id: 'platform',
      checkout: 'dedicated',
    })
    expect(updated).toContain('checkout: dedicated')
  })

  it('writes an explicit store map form when the update supplies a checkout kind', () => {
    const updated = updateProjectBindingContent('schema: spec-driven\nstore: platform\n', {
      store: { id: 'platform', checkout: 'dedicated' },
    })

    expect(inspectProjectBinding(updated).store).toEqual({
      state: 'declared',
      id: 'platform',
      checkout: 'dedicated',
    })
    expect(updated).toContain('schema: spec-driven')
  })
})

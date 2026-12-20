/**
 * Orthogonal intents (updated 2026-12-20 Asia/Shanghai):
 * 1. Delegate single-select segmented button state, group semantics, roving focus, and keyboard activation to the exact beta.26 UI SDK ToggleGroup/Toggle primitive.
 * 2. Preserve OpenSpecUI visual geometry, tone/presentation classes, controlled value/onChange authority, and per-option Tooltip behavior.
 * 3. Keep every option a native toggle button with aria-pressed while adding a required accessible group name.
 *
 * Original request (2026-07-29): shared segmented buttons for mode and settings selection.
 * Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
 */
import { Tooltip } from '@/components/tooltip'
import { cn } from '@/lib/utils'
import { Toggle, ToggleGroup } from '@ui-sdk/react/toggle'
import type { ReactNode } from 'react'

export interface ButtonGroupOption<T extends string = string> {
  value: T
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
  ariaLabel?: string
  tooltip?: ReactNode
}

interface ButtonGroupProps<T extends string = string> {
  /** Accessible name for the single-select toggle group. */
  ariaLabel: string
  value: T
  options: readonly ButtonGroupOption<T>[]
  onChange: (value: T) => void
  className?: string
  tone?: 'default' | 'terminal'
  presentation?: 'label' | 'icon-only' | 'icon-label'
}

/**
 * Compact segmented buttons with single-select behavior.
 */
export function ButtonGroup<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
  className = '',
  tone = 'default',
  presentation = 'label',
}: ButtonGroupProps<T>) {
  const containerClassName =
    tone === 'terminal'
      ? 'border-terminal-foreground/25 bg-terminal/70 text-terminal-foreground'
      : 'border-border bg-card'

  return (
    <ToggleGroup<T>
      aria-label={ariaLabel}
      value={[value]}
      onValueChange={(nextValue) => {
        const next = nextValue[0]
        if (next !== undefined && next !== value) onChange(next)
      }}
      deselectable={false}
      className={cn(
        'inline-flex w-fit max-w-full shrink-0 self-start overflow-hidden rounded-md border',
        containerClassName,
        className
      )}
    >
      {options.map((option, index) => {
        const active = option.value === value
        const stateClassName = active
          ? 'bg-primary text-primary-foreground'
          : option.disabled
            ? tone === 'terminal'
              ? 'text-terminal-foreground/72'
              : 'text-muted-foreground'
            : tone === 'terminal'
              ? 'text-terminal-foreground/72 hover:bg-terminal-foreground/10 hover:text-terminal-foreground'
              : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
        const accessibleLabel =
          option.ariaLabel ?? (typeof option.label === 'string' ? option.label : undefined)
        const tooltipContent = option.tooltip ?? accessibleLabel
        const content =
          presentation === 'icon-only' ? (
            (option.icon ?? option.label)
          ) : presentation === 'icon-label' && option.icon ? (
            <>
              {option.icon}
              <span>{option.label}</span>
            </>
          ) : (
            option.label
          )

        const toggle = (
          <Toggle
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-label={presentation === 'icon-only' ? accessibleLabel : undefined}
            title={
              presentation === 'icon-only' && typeof accessibleLabel === 'string'
                ? accessibleLabel
                : undefined
            }
            className={cn(
              'inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors',
              option.disabled && 'cursor-not-allowed opacity-50',
              presentation === 'icon-only' ? 'h-8 w-8 p-0' : 'px-3 py-1.5',
              index > 0
                ? tone === 'terminal'
                  ? 'border-terminal-foreground/20 border-l'
                  : 'border-border border-l'
                : '',
              stateClassName
            )}
          >
            {content}
          </Toggle>
        )

        return tooltipContent ? (
          <Tooltip key={option.value} content={tooltipContent}>
            {toggle}
          </Tooltip>
        ) : (
          toggle
        )
      })}
    </ToggleGroup>
  )
}

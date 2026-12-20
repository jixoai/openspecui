/**
 * Orthogonal intents (updated 2026-12-20 Asia/Shanghai):
 * 1. Delegate generic switch state, native form participation, and keyboard/focus semantics to the exact beta.26 UI SDK primitive.
 * 2. Preserve the shared button/thumb geometry, classes, id/name/required/readOnly/disabled props, callbacks, and owner-controlled checked state.
 * 3. Emit checked changes only through the existing onCheckedChange callback so calling surfaces retain domain authority.
 *
 * Original request (2026-07-29): shared settings and command-option on/off control.
 * Original request: "展开一项长期工作，将我们的底层，接入 vercel 的 ui-sdk（它支持 React、Vue、Svelte，不用担心），必要的情况下可以优化样式，它们主要提供更加健壮的组件、状态机"
 */
import { cn } from '@/lib/utils'
import { SwitchThumb, Switch as UiSwitch } from '@ui-sdk/react/switch'
import type { FocusEventHandler } from 'react'

interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  ariaLabel?: string
  id?: string
  name?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  onBlur?: FocusEventHandler<HTMLElement>
  onFocus?: FocusEventHandler<HTMLElement>
  className?: string
  thumbClassName?: string
}

/**
 * Shared on/off control for settings and command options.
 */
export function Switch({
  checked,
  onCheckedChange,
  ariaLabel,
  id,
  name,
  required,
  disabled,
  readOnly,
  onBlur,
  onFocus,
  className,
  thumbClassName,
}: SwitchProps) {
  return (
    <UiSwitch
      id={id}
      name={name}
      checked={checked}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      aria-label={ariaLabel}
      onCheckedChange={(next) => onCheckedChange(next)}
      onBlur={onBlur}
      onFocus={onFocus}
      className={cn(
        'inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent p-0.5 outline-none transition-colors',
        'focus-visible:ring-primary focus-visible:ring-1',
        checked
          ? 'border-primary bg-primary'
          : 'bg-muted-foreground/30 hover:bg-muted-foreground/40',
        disabled && 'cursor-not-allowed opacity-50',
        readOnly && !disabled && 'cursor-default',
        className
      )}
    >
      <SwitchThumb
        aria-hidden="true"
        className={cn(
          'pointer-events-none block h-5 w-5 rounded-full bg-white transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0',
          thumbClassName
        )}
      />
    </UiSwitch>
  )
}

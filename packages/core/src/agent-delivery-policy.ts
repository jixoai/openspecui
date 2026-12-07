/**
 * Orthogonal intents (created 2026-08-01 Asia/Shanghai):
 * 1. Define the structured Agent profile, delivery, and workflow mutation contract.
 * 2. Normalize Core versus Custom workflow semantics exactly once.
 * 3. Preserve unknown environment-global JSON fields while updating official Agent policy keys.
 *
 * Original request (2026-08-01): keep raw environment config authoring while moving official Agent controls to Config.
 */

import { z } from 'zod'
import type { CliJsonValue } from './cli-contracts/command-result.js'
import { OPSX_ALL_WORKFLOWS, OPSX_CORE_PROFILE_WORKFLOWS } from './opsx-workflows.js'

export const AgentDeliveryProfileSchema = z.enum(['core', 'custom'])
export const AgentDeliveryModeSchema = z.enum(['both', 'skills', 'commands'])
export const AgentDeliveryWorkflowSchema = z.enum(OPSX_ALL_WORKFLOWS)

/**
 * The mutable structured policy.
 *
 * `delivery` is deliberately absent: OpenSpec 2.0 retired the key (it is still parsed so older
 * configs keep working, but nothing reads it), so a surface that cannot edit it must not write
 * it either. Writing a stale draft value back would silently revert an external edit to a key
 * this page no longer shows a control for. The authored value therefore stays untouched, and
 * changing it remains the raw Environment editor's job.
 */
export const AgentDeliveryPolicyUpdateSchema = z
  .object({
    profile: AgentDeliveryProfileSchema,
    workflows: z.array(AgentDeliveryWorkflowSchema),
  })
  .superRefine((value, context) => {
    if (new Set(value.workflows).size !== value.workflows.length) {
      context.addIssue({ code: 'custom', message: 'Agent workflows must be unique.' })
    }
  })

export type AgentDeliveryProfile = z.infer<typeof AgentDeliveryProfileSchema>
export type AgentDeliveryMode = z.infer<typeof AgentDeliveryModeSchema>
export type AgentDeliveryPolicyUpdate = z.infer<typeof AgentDeliveryPolicyUpdateSchema>

export interface AgentDeliveryPolicy {
  profile: AgentDeliveryProfile
  delivery: AgentDeliveryMode
  workflows: (typeof OPSX_ALL_WORKFLOWS)[number][]
}

/**
 * Normalize authored policy for projection reads.
 *
 * `delivery` is still normalized here because the projection reports the authored value as
 * evidence; it just never becomes a mutation target again.
 */
export function normalizeAgentDeliveryPolicy(input: {
  profile?: string | null
  delivery?: string | null
  workflows?: readonly string[] | null
}): AgentDeliveryPolicy {
  const profile: AgentDeliveryProfile = input.profile === 'custom' ? 'custom' : 'core'
  const delivery: AgentDeliveryMode =
    input.delivery === 'skills' || input.delivery === 'commands' ? input.delivery : 'both'
  const workflows =
    profile === 'core'
      ? [...OPSX_CORE_PROFILE_WORKFLOWS]
      : OPSX_ALL_WORKFLOWS.filter((workflow) => input.workflows?.includes(workflow))
  return { profile, delivery, workflows }
}

/**
 * Update only the still-mutable official Agent policy keys.
 *
 * Every other authored member — `delivery` included, since 2.0 retired it — is carried through
 * untouched rather than normalized or re-defaulted.
 */
export function applyAgentDeliveryPolicy(
  config: Readonly<Record<string, CliJsonValue>> | null,
  update: AgentDeliveryPolicyUpdate
): Record<string, CliJsonValue> {
  const policy = normalizeAgentDeliveryPolicy(update)
  return {
    ...config,
    profile: policy.profile,
    workflows: policy.workflows,
  }
}

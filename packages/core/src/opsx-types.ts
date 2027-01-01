/**
 * Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
 * 1. Publish runtime schemas for final Projection Work payloads, including transformed Apply progress.
 * 2. Keep isPlanningComplete as the authoritative planning fact over any local tracked alias.
 * 3. Carry CLI status evidence, diagnostics, and per-artifact requires as typed facts.
 * 4. Preserve root-context and store projections as browser-safe contracts.
 * 5. Keep projection notices distinct from payload data so failures never masquerade as results.
 * 6. Project the OpenSpec 1.13 Apply `warnings` and `missingPrerequisites` fields through the
 *    input and final projection schemas verbatim: optional everywhere, never defaulted to
 *    empty arrays, and never allowed to alter state/progress/tasks semantics.
 * 7. Project the OpenSpec 1.13.2 Apply tracking-evidence members (`taskTrackingConfigured`,
 *    `unavailableTrackingFiles`) the same way: absent-when-upstream-absent (never a
 *    synthesized `false` or empty array), verbatim evidence, never apply gating.
 * 8. Keep `isGlobPattern` a verbatim parity port of the pinned CLI's artifact-graph
 *    recognition (OpenSpec 1.13.2, references/openspec/src/core/artifact-graph/outputs.ts):
 *    original wildcards plus extglob groups and brace expansions after POSIX separator
 *    normalization — watcher-granularity only, so dependency watching never forks upstream.
 * 9. Project the OpenSpec 1.14 Apply task source locations (`sourcePath` absolute,
 *    `line` 1-based) through the shared ApplyTaskSchema verbatim: optional, never
 *    re-derived, absent-when-upstream-absent, never inputs to progress authority.
 * 10. Project the OpenSpec 1.14 Status top-level `warnings` advisory array through the
 *    retained ChangeStatusSchema: verbatim CLI evidence (unrecognized `.openspec.yaml`
 *    keys), optional with no empty-array default, never a gate on planning facts — and
 *    explicitly copied through the Kernel's projectWorkflowStatus rebuild so decode-time
 *    passthrough retention is not lost there.
 * 11. Project the OpenSpec 2.5 Apply `trackingFiles: string[]` member through both the input and
 *    final projection schemas (required, always an array; `[]` when no tracking or no file
 *    exists; unreadable files stay listed and also appear in `unavailableTrackingFiles`). The
 *    deprecated `tasks` list stays required and verbatim; trackingFiles is evidence only and
 *    never changes progress or apply gating.
 *
 * Original request (2026-07-15): "为内核载荷建立强类型。"
 * Original request (2026-08-15): "v9的适配需要同时适配 1.8和1.9。"
 * Original request (2026-09-12): "Openspec 1.13.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。"
 * Original request (2026-09-26): "Openspec 1.13.2 释放了…" — tracking-evidence projection + glob-recognition watcher parity (update-openspec-cli-1132 Slice 2).
 * Original request (2026-10-02): "Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue" — typed contracts Slice 2 (target-openspec-cli-114-line).
 * 2027-01-01 (update-openspec-cli-25): project OpenSpec 2.5 apply `trackingFiles` evidence through
 * the transformed Apply projection; `tasks` stays required under its deprecation window.
 */
import { z } from 'zod'
import type { CliJsonValue } from './cli-contracts/command-result.js'
import {
  CliDiagnosticSchema,
  CliReferenceIndexEntrySchema,
  CliRootSchema,
} from './cli-contracts/common.js'
import { CliSchemaInfoSchema } from './cli-contracts/schema-resolution.js'
import {
  CliActionContextSchema,
  CliArtifactPathSchema,
  CliPlanningHomeSchema,
  CliSchemaResolutionSchema,
  CliSchemaShadowSchema,
  CliTemplateEntrySchema,
} from './cli-contracts/workflow.js'
import { createApplyInstructionProgress } from './task-progress.js'

/**
 * Recognizes artifact globs while preserving literal output filenames — a verbatim
 * parity port of the pinned CLI's artifact-graph recognition (OpenSpec 1.13.2,
 * references/openspec/src/core/artifact-graph/outputs.ts, including its
 * `toPosixPath` normalization, extglob regex, and brace-expansion scanner with
 * unmatched-closer/empty-stack semantics). Watcher-granularity only.
 */
const EXTGLOB_RE = /[!*+?@]\([^(]*\)/u
const BRACE_EXPANSION_SEPARATORS_RE = /,|\.\./u

function hasBraceExpansion(pattern: string): boolean {
  const openings: number[] = []
  for (let index = 0; index < pattern.length; index += 1) {
    if (pattern[index] === '{') openings.push(index)
    if (pattern[index] !== '}') continue
    const opening = openings.pop()
    if (
      opening !== undefined &&
      BRACE_EXPANSION_SEPARATORS_RE.test(pattern.slice(opening, index))
    ) {
      return true
    }
  }
  return false
}

/** Check if an outputPath contains glob pattern characters */
export function isGlobPattern(pattern: string): boolean {
  // Keep the original wildcard rules and recognize brace expansions and extglobs.
  const normalized = pattern.replace(/\\/g, '/')
  return (
    normalized.includes('*') ||
    normalized.includes('?') ||
    normalized.includes('[') ||
    EXTGLOB_RE.test(normalized) ||
    hasBraceExpansion(normalized)
  )
}

/** Runtime schema for one JSON value retained from a CLI Status stdout document. */
const OpsxCliJsonValueSchema: z.ZodType<CliJsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(OpsxCliJsonValueSchema),
    z.record(z.string(), OpsxCliJsonValueSchema),
  ])
)

/** Raw process and parser evidence retained beside one live CLI projection. */
export const OpsxCliEvidenceSchema = z
  .object({
    command: z.enum(['status', 'instructions', 'instructions apply', 'instructions archive']),
    success: z.boolean(),
    stdout: z.string(),
    stderr: z.string(),
    exitCode: z.number().int().nullable(),
    payload: OpsxCliJsonValueSchema.nullable(),
    diagnostics: z.array(CliDiagnosticSchema),
    contractError: z.string().optional(),
    selector: z.object({ store: z.string().optional() }).strict(),
    root: CliRootSchema.optional(),
  })
  .passthrough()

export type OpsxCliEvidence = z.infer<typeof OpsxCliEvidenceSchema>

/** Status-specific evidence kept as a narrow public contract for consumers. */
export const OpsxStatusEvidenceSchema = OpsxCliEvidenceSchema.extend({
  command: z.literal('status'),
})

export type OpsxStatusEvidence = z.infer<typeof OpsxStatusEvidenceSchema>

const OpsxArtifactInstructionsEvidenceSchema = OpsxCliEvidenceSchema.extend({
  command: z.literal('instructions'),
})

const OpsxApplyInstructionsEvidenceSchema = OpsxCliEvidenceSchema.extend({
  command: z.literal('instructions apply'),
})

const OpsxArchiveInstructionsEvidenceSchema = OpsxCliEvidenceSchema.extend({
  command: z.literal('instructions archive'),
})

export const ArtifactStatusSchema = z.object({
  id: z.string(),
  outputPath: z.string(),
  status: z.enum(['done', 'skipped', 'ready', 'blocked']),
  requires: z.array(z.string()),
  missingDeps: z.array(z.string()).optional(),
  relativePath: z.string().optional(),
})

export type ArtifactStatus = z.infer<typeof ArtifactStatusSchema>

export const ChangeStatusSchema = z.object({
  changeName: z.string(),
  schemaName: z.string(),
  /** Planning-artifact completion fact from the CLI; never an implementation-task authority. */
  isPlanningComplete: z.boolean(),
  applyRequires: z.array(z.string()),
  artifacts: z.array(ArtifactStatusSchema),
  /**
   * OpenSpec 1.14 top-level advisory warnings (unrecognized `.openspec.yaml` keys).
   * Verbatim CLI evidence, absent when the CLI omitted it — never a synthesized empty
   * array and never a gate on planning facts or actions. The Kernel's
   * `projectWorkflowStatus` rebuild copies this member explicitly because the
   * decode-side `.passthrough()` retention does not survive the object rebuild.
   */
  warnings: z.array(z.string()).optional(),
  /**
   * OpenSpec 2.4: the linked preset this change uses, when metadata names one. The preset supplies
   * the schema, so `schemaName` is the preset's schema name and this member is the provenance of it.
   * Absent when the change uses a plain schema. Copied explicitly by `projectWorkflowStatus` for the
   * same reason as `warnings`: the rebuild strips the decode-side passthrough retention.
   */
  preset: z.string().optional(),
  provenance: z.discriminatedUnion('kind', [
    z.object({
      kind: z.literal('cli'),
      planningHome: CliPlanningHomeSchema,
      changeRoot: z.string(),
      artifactPaths: z.record(CliArtifactPathSchema),
      nextSteps: z.array(z.string()),
      actionContext: CliActionContextSchema,
      root: CliRootSchema,
      evidence: OpsxStatusEvidenceSchema,
    }),
    z.object({ kind: z.literal('static') }),
  ]),
})

export type ChangeStatus = z.infer<typeof ChangeStatusSchema>

export const DependencyInfoSchema = z.object({
  id: z.string(),
  done: z.boolean(),
  path: z.string(),
  description: z.string(),
  skipped: z.boolean().optional(),
})

export type DependencyInfo = z.infer<typeof DependencyInfoSchema>

export const ApplyTaskSchema = z.object({
  id: z.string(),
  description: z.string(),
  done: z.boolean(),
  /**
   * OpenSpec 1.14 LocatedTask source locations: the absolute `sourcePath` of the file
   * the checkbox lives in plus its 1-based `line`. Optional because older payloads may
   * lack them; verbatim CLI evidence, never re-derived or second-guessed, and never an
   * input to `createApplyInstructionProgress`.
   */
  sourcePath: z.string().optional(),
  line: z.number().optional(),
})

export type ApplyTask = z.infer<typeof ApplyTaskSchema>

const ApplyInstructionsContextFilePathsSchema = z
  .union([z.string(), z.array(z.string())])
  .transform((paths) => (Array.isArray(paths) ? paths : [paths]))

export const ApplyInstructionsContextFilesSchema = z.record(ApplyInstructionsContextFilePathsSchema)

const ApplyInstructionsInputSchema = z.object({
  changeName: z.string(),
  changeDir: z.string(),
  schemaName: z.string(),
  contextFiles: ApplyInstructionsContextFilesSchema,
  progress: z.object({
    total: z.number(),
    complete: z.number(),
    remaining: z.number(),
  }),
  // OpenSpec 2.5 deprecates the parsed task list (removal at the next major); it stays
  // required and verbatim until then.
  tasks: z.array(ApplyTaskSchema),
  // OpenSpec 2.5 required tracking-file evidence: absolute path of every existing file
  // holding tracked tasks, each once; `[]` when no tracking or no file exists; unreadable
  // files stay listed here and also appear in `unavailableTrackingFiles`.
  trackingFiles: z.array(z.string()),
  state: z.enum(['blocked', 'all_done', 'ready']),
  missingArtifacts: z.array(z.string()).optional(),
  // OpenSpec 1.13 additive members: conditionally spread upstream, so they are
  // optional here with no default; verbatim evidence, never apply gating.
  missingPrerequisites: z.array(z.string()).optional(),
  warnings: z.array(z.string()).optional(),
  // OpenSpec 1.13.2 additive members: emitted from 1.13.2 only (the window still
  // admits 1.13.0/1.13.1 which never emit them); verbatim evidence, never apply
  // gating and never inputs to createApplyInstructionProgress. Absence means
  // "unknown (pre-1.13.2 CLI)" for the boolean and "everything readable" for the
  // array — neither may be synthesized as `false`/`[]`.
  taskTrackingConfigured: z.boolean().optional(),
  unavailableTrackingFiles: z.array(z.object({ path: z.string(), reason: z.string() })).optional(),
  instruction: z.string(),
  references: z.array(CliReferenceIndexEntrySchema).optional(),
  context: z.string().optional(),
  operationGuidance: z.array(z.string()).optional(),
  evidence: OpsxApplyInstructionsEvidenceSchema,
})

const ApplyInstructionProgressSchema = z.object({
  source: z.literal('openspec-instructions-apply'),
  total: z.number(),
  complete: z.number(),
  remaining: z.number(),
  state: z.enum(['blocked', 'all_done', 'ready']),
  divergence: z
    .object({
      kind: z.literal('tracked-task-mismatch'),
      message: z.string(),
      apply: z.object({
        total: z.number(),
        complete: z.number(),
        remaining: z.number(),
      }),
      tracked: z.object({
        total: z.number(),
        completed: z.number(),
        remaining: z.number(),
        phase: z.enum(['no-tasks', 'in-progress', 'complete']),
      }),
    })
    .nullable(),
})

/** Runtime schema for the final transformed Apply projection returned to clients. */
export const ApplyInstructionsProjectionSchema = z.object({
  changeName: z.string(),
  changeDir: z.string(),
  schemaName: z.string(),
  contextFiles: ApplyInstructionsContextFilesSchema,
  // Deprecated by OpenSpec 2.5 (next-major removal); still required and verbatim.
  tasks: z.array(ApplyTaskSchema),
  // OpenSpec 2.5 tracking-file evidence, projected unchanged through the transform below.
  trackingFiles: z.array(z.string()),
  state: z.enum(['blocked', 'all_done', 'ready']),
  missingArtifacts: z.array(z.string()).optional(),
  // OpenSpec 1.13 additive members: conditionally spread upstream, so they are
  // optional here with no default; verbatim evidence, never apply gating.
  missingPrerequisites: z.array(z.string()).optional(),
  warnings: z.array(z.string()).optional(),
  // OpenSpec 1.13.2 additive members: emitted from 1.13.2 only (the window still
  // admits 1.13.0/1.13.1 which never emit them); verbatim evidence, never apply
  // gating and never inputs to createApplyInstructionProgress. Absence means
  // "unknown (pre-1.13.2 CLI)" for the boolean and "everything readable" for the
  // array — neither may be synthesized as `false`/`[]`.
  taskTrackingConfigured: z.boolean().optional(),
  unavailableTrackingFiles: z.array(z.object({ path: z.string(), reason: z.string() })).optional(),
  instruction: z.string(),
  references: z.array(CliReferenceIndexEntrySchema).optional(),
  context: z.string().optional(),
  operationGuidance: z.array(z.string()).optional(),
  evidence: OpsxApplyInstructionsEvidenceSchema,
  applyInstructionProgress: ApplyInstructionProgressSchema,
})

export const ApplyInstructionsSchema = ApplyInstructionsInputSchema.transform(
  ({ progress, ...instructions }) => ({
    ...instructions,
    applyInstructionProgress: createApplyInstructionProgress({
      ...progress,
      state: instructions.state,
    }),
  })
).pipe(ApplyInstructionsProjectionSchema)

export type ApplyInstructions = z.infer<typeof ApplyInstructionsSchema>

export const ArchiveInstructionsSchema = z.object({
  changeName: z.string(),
  context: z.string().optional(),
  operationGuidance: z.array(z.string()).optional(),
  evidence: OpsxArchiveInstructionsEvidenceSchema,
})

export type ArchiveInstructions = z.infer<typeof ArchiveInstructionsSchema>

const NullableString = z.string().nullable().optional()

export const ArtifactInstructionsSchema = z.object({
  changeName: z.string(),
  artifactId: z.string(),
  schemaName: z.string(),
  changeDir: z.string(),
  outputPath: z.string(),
  description: z.string(),
  instruction: NullableString,
  context: NullableString,
  rules: z.array(z.string()).optional().nullable(),
  template: z.string(),
  dependencies: z.array(DependencyInfoSchema),
  unlocks: z.array(z.string()),
  references: z.array(CliReferenceIndexEntrySchema).optional(),
  evidence: OpsxArtifactInstructionsEvidenceSchema,
})

export type ArtifactInstructions = z.infer<typeof ArtifactInstructionsSchema>

/** CLI-owned Schema list item projected by OPSX. */
export const SchemaInfoSchema = CliSchemaInfoSchema

export type SchemaInfo = z.infer<typeof SchemaInfoSchema>

/** CLI-owned schema resolution enriched only with display-safe paths. */
export const SchemaResolutionSchema = CliSchemaResolutionSchema.extend({
  displayPath: z.string().optional(),
  shadows: z.array(
    CliSchemaShadowSchema.extend({
      displayPath: z.string().optional(),
    })
  ),
})

export type SchemaResolution = z.infer<typeof SchemaResolutionSchema>

/** CLI-owned template index enriched only with display-safe paths. */
export const TemplatesSchema = z.record(
  CliTemplateEntrySchema.extend({ displayPath: z.string().optional() })
)

export type TemplatesMap = z.infer<typeof TemplatesSchema>

export const SchemaArtifactSchema = z.object({
  id: z.string(),
  outputPath: z.string(),
  description: z.string().optional(),
  template: z.string().optional(),
  instruction: z.string().optional(),
  requires: z.array(z.string()),
})

export type SchemaArtifact = z.infer<typeof SchemaArtifactSchema>

export const SchemaDetailSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  version: z.union([z.string(), z.number()]).optional(),
  artifacts: z.array(SchemaArtifactSchema),
  applyRequires: z.array(z.string()),
  applyTracks: z.string().optional(),
  applyInstruction: z.string().optional(),
})

export type SchemaDetail = z.infer<typeof SchemaDetailSchema>

/** Runtime schema for the aggregate Schema workspace projection. */
export const OpsxConfigBundleSchema = z.object({
  schemas: z.array(SchemaInfoSchema),
  schemaDetails: z.record(z.string(), SchemaDetailSchema.nullable()),
  schemaResolutions: z.record(z.string(), SchemaResolutionSchema.nullable()),
})

export type OpsxConfigBundle = z.infer<typeof OpsxConfigBundleSchema>

/** Runtime schema for one resolved template body and its physical provenance. */
export const TemplateContentSchema = z.object({
  content: z.string().nullable(),
  path: z.string(),
  displayPath: z.string().optional(),
  source: z.enum(['project', 'user', 'package']),
})

/** Runtime schema for template bodies keyed by artifact id. */
export const TemplateContentMapSchema = z.record(z.string(), TemplateContentSchema)

export type TemplateContentMap = z.infer<typeof TemplateContentMapSchema>

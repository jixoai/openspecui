# OpenSpec UI - AI Development Guidelines

## Core Architecture: Reactive File System

**All file-based data MUST use the reactive file system (`@openspecui/core/reactive-fs`).**

### Rules

1. **File reads**: Use `reactiveReadFile`, `reactiveReadDir`, `reactiveExists`, `reactiveStat`
2. **Never use**: `fs.existsSync`, `fs.readFileSync`, or non-reactive async fs methods for data that needs real-time updates
3. **Subscriptions**: Every query that reads files should have a corresponding subscription using `createReactiveSubscription`

### Pattern

```typescript
// packages/server/src/router.ts

// Query (for initial load)
getData: publicProcedure.query(async ({ ctx }) => {
  return someReactiveFunction(ctx.projectDir)
}),

// Subscription (for real-time updates)
subscribe: publicProcedure.subscription(({ ctx }) => {
  return createReactiveSubscription(() => someReactiveFunction(ctx.projectDir))
}),
```

### Frontend

```typescript
// packages/web/src/lib/use-subscription.ts
// Use subscription hooks instead of useQuery for reactive data

const { data } = useConfiguredToolsSubscription() // Reactive
// NOT: useQuery(trpc.cli.getConfiguredTools.queryOptions()) // Non-reactive
```

## Project Structure

- `packages/core` - Reactive file system, adapters, schemas
- `packages/server` - tRPC router with HTTP/WebSocket
- `packages/web` - React frontend
- `packages/cli` - CLI entry point
- `references/openspec` - Official OpenSpec CLI reference

## Key Files

- `packages/core/src/reactive-fs/` - Reactive file system implementation
- `packages/server/src/reactive-subscription.ts` - tRPC subscription helper
- `packages/web/src/lib/use-subscription.ts` - React subscription hooks

## CLI Argument Parsing

**Always use `yargs` for CLI argument parsing. Never write custom parseArgs functions.**

- Use `yargs` + `yargs/helpers` for consistent argument handling
- Use `INIT_CWD` environment variable to resolve paths relative to original working directory
- Support both `--option value` and `--option=value` formats (yargs handles this automatically)
- Filter out `--` separator when using with pnpm/tsx (they add `--` before script arguments)

```typescript
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'
import { resolve } from 'node:path'

const originalCwd = process.env.INIT_CWD || process.cwd()

// Filter out '--' separator that pnpm/tsx adds
const args = hideBin(process.argv).filter((arg) => arg !== '--')

const argv = await yargs(args)
  .option('dir', {
    alias: 'd',
    type: 'string',
    default: '.',
  })
  .parse()

const projectDir = resolve(originalCwd, argv.dir)
```

## CLI-First Architecture

**OpenSpec UI is a visual interface for the OpenSpec CLI. Prefer using CLI commands over custom implementations.**

### Rules

1. **Use CLI when available**: For operations like `init`, `archive`, `validate` - call the OpenSpec CLI via `CliExecutor`
2. **Custom logic only when necessary**: Only implement custom logic when CLI doesn't support the operation (e.g., file reading, task toggling)
3. **Reference implementation**: Check `references/openspec/` for the official CLI implementation when building custom logic
4. **Streaming output**: Use `executeStream` for long-running CLI commands to show real-time terminal output

### CLI Commands

```bash
# Check available commands
openspec --help

# Init with tools
openspec init --tools=claude,cursor

# Archive a change
openspec archive -y <change-name> [--skip-specs] [--no-validate]

# Validate
openspec validate [spec|change] [id]
```

### Implementation Pattern

```typescript
// Use CLI for operations
const result = await ctx.cliExecutor.archive(changeId, { skipSpecs: true })

// Use streaming for real-time output
await ctx.cliExecutor.archiveStream(changeId, options, (event) => {
  emit.next(event) // Send to frontend via WebSocket
})
```

## Important Reference Files

**At the start of each session, read `references/openspec-2.5.0-report.md` for the current OpenSpec protocol and OpenSpecUI adaptation boundary. Use `references/openspec-2.4.2-report.md`, `references/openspec-2.4.1-report.md`, `references/openspec-1.16.0-report.md`, `references/openspec-1.15.0-report.md`, `references/openspec-1.14.3-report.md`, `references/openspec-1.14.2-report.md`, `references/openspec-1.14.1-report.md`, `references/openspec-1.14.0-report.md`, `references/openspec-1.13.2-report.md`, `references/openspec-1.13.1-report.md`, `references/openspec-1.13.0-report.md`, `references/openspec-1.12.0-report.md`, `references/openspec-1.9.0-report.md`, and `references/openspec-0.16.0-report.md` only as historical domain-model context.**

This file contains:

- The exact pinned OpenSpec release and source commit
- Workflow JSON and artifact-state protocol changes
- Root, Store, Spec identity, and tool-delivery ownership
- The approved decision frontier for the next OpenSpecUI major line

## README Versioning Convention

**README files are versioned by OpenSpec CLI version, not openspecui version.**

### Rules

1. **Current README**: `README.md` contains documentation for the current supported OpenSpec CLI version
2. **Historical READMEs**: When OpenSpec CLI has breaking changes, archive the old README as `README-{OPENSPEC_VERSION}.md`
3. **Version reference**: The version number (e.g., `0.16.0`) refers to the **OpenSpec CLI version**, not openspecui version
4. **Links**: New `README.md` should reference historical README files at the bottom

### Example

```
README.md              # Current (for openspec 0.17.x)
README-0.16.0.md       # Archived (for openspec 0.16.x)
README-0.15.0.md       # Archived (for openspec 0.15.x)
```

### When to Create New README Version

- OpenSpec CLI has breaking changes that affect openspecui usage
- Installation or configuration steps change significantly
- API or command interface changes

### Package README

- `packages/cli/README.md` is the npm-facing README of the `openspecui` package, scoped to the
  current release line only. Whenever a release updates the repository `README.md`, update the
  package README in the same delivery (see the Release README law in `AGENTS.md`).

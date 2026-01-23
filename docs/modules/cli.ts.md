# cli.ts

## Purpose
The `cli.ts` module serves as the entry point for the command-line interface (CLI) of the `ai-doc-agent` application. It enables users to interact with the AI-powered documentation generator through terminal commands.

## Responsibilities
- Define and configure the CLI program using the `commander` library.
- Set basic program metadata including its name, description, and version.
- Register the `generate` command which triggers documentation generation.
- Parse command-line arguments and execute the appropriate command actions.

## Main Files
- `src/cli.ts` — Contains the CLI setup and command registration.
- `src/commands/generate.ts` — Defines the `generateDocs` function that executes the logic for generating documentation. (Referenced but source not included here.)

## Execution Flow
1. The script is invoked from the command line using the `#!/usr/bin/env node` shebang.
2. A new `Command` instance from `commander` is created and configured with:
   - Program name (`ai-doc-agent`)
   - Description (`AI-powered documentation generator`)
   - Version (`0.1.0`)
3. The `generate` command is registered with two options:
   - `--since <commit>`: allows filtering documents to only analyze changes since a specified commit.
   - `--output <dir>`: specifies the output directory for the generated docs, defaulting to `"docs"`.
4. When the `generate` command is executed, the provided options are passed to the `generateDocs` function.
5. The CLI parses command-line arguments and delegates execution accordingly.

## Edge Cases / Constraints
- The module assumes the presence of the `generateDocs` function in `./commands/generate`; if missing or failing, the CLI will not function correctly.
- The `--since` option expects a commit identifier string; no validation logic is shown here.
- The `--output` option defaults to `docs` if not specified, but no validation is implemented on directory path correctness.
- No error handling or user feedback mechanisms are present in this code snippet beyond what `commander` provides by default.
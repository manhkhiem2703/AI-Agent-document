# commands

## Purpose
The `commands` module is responsible for generating comprehensive documentation for a project. It automates the process of collecting source file information, analyzing project architecture, detecting modules, and producing markdown documentation files.

## Responsibilities
- Determine the relevant files to document based on either a given Git commit reference or by scanning the entire project.
- Generate an architecture-level document summarizing the project's structure.
- Detect logical modules within the project and generate individual documentation for each module.
- Write the generated documentation to specified output paths.
- Provide console feedback on the documentation generation progress.

## Main Files
- `src/commands/generate.ts`: Contains the core function `generateDocs` that executes the documentation generation process.

## Execution Flow
1. Determine the project's root directory (`process.cwd()`).
2. Retrieve the list of files to process:
   - If an optional `since` Git reference is provided, obtain changed files since that commit.
   - Otherwise, scan the entire project directory to list all files.
3. Generate the architecture document:
   - Construct a textual "tree" based on relative file paths.
   - Read and concatenate contents of up to 25 files to form the source input.
   - Pass the constructed inputs to `generateArchitectureDoc`.
   - Write the resulting architecture documentation to `architecture.md` in the specified output directory.
4. Detect modules from the collected files relative to the project root.
5. Generate documentation for each detected module:
   - For each module, create a file list textual summary.
   - Concatenate contents of up to 20 files belonging to that module.
   - Pass these to `generateModuleDocs`.
   - Write the resulting module documentation file under `<output>/modules/<moduleName>.md`.
   - Log the generation of each module doc to the console.
6. Log completion of the entire documentation generation process.

## Edge Cases / Constraints
- Only the first 25 files are used in generating the architecture document source due to possible performance or relevance considerations.
- Similarly, only up to 20 files per module are used for module documentation source.
- The module detection relies on external logic provided by `detectModules`.
- If `since` is provided but yields no changed files, the architecture and module documentation will be based on an empty or limited file set.
- The reading of file content is synchronous (`readFile` function called inside array maps) which might affect performance for large projects.
- Assumption: Output paths provided in options exist or are writable; no explicit directory creation logic is visible in this code snippet.
# git

## Purpose
The `git` module provides utilities for interacting with the Git version control system to support source code changes detection.

## Responsibilities
- Retrieve a list of source code files that have changed since a specified Git commit or reference.
- Filter changed files to include only TypeScript and JavaScript source files.

## Main Files
- `src/git/gitUtils.ts`: Contains core utility functions to perform Git operations, specifically detecting changed files.

## Execution Flow
- The main function `getChangedFiles` accepts an optional `since` parameter representing a Git commit hash, branch name, tag, or any valid Git reference.
- If the `since` parameter is not provided, the function returns an empty array immediately.
- If `since` is provided, the function executes the shell command `git diff --name-only <since>` using Node.js `execSync` to get a list of changed files since the specified Git reference.
- The raw output string from the Git command is split into lines.
- Each line is filtered to remove empty strings.
- Finally, the list is further filtered to include only files with extensions `.ts`, `.tsx`, `.js`, or `.jsx`.
- The resulting array of filtered file paths is returned.

## Edge Cases / Constraints
- If no `since` value is provided, the function returns an empty list—no Git command is executed.
- The function assumes the current working directory is inside a valid Git repository.
- Only files with extensions related to TypeScript and JavaScript source code are returned; other changed files are ignored.
- If the Git command fails (e.g., invalid reference, not a Git repository), the function will throw an error from `execSync`.
- No asynchronous handling; `execSync` is used, which may block the event loop during execution.
# cli.ts

## Purpose
The `cli.ts` module serves as the command-line interface (CLI) entry point for the `ai-doc-agent` application. Its primary purpose is to define available commands and options, parse user input from the command line, and dispatch to the appropriate underlying functionality based on the executed command.

## Responsibilities
*   **Initialize CLI Program**: Sets up the Commander.js instance, which is responsible for defining and parsing CLI commands and options.
*   **Load Environment Variables**: Utilizes `dotenv/config` to load environment variables from `.env` files, making them accessible to the application.
*   **Define Program Metadata**: Configures the application's name (`ai-doc-agent`), description ("AI-powered documentation generator"), and version (`0.1.12`).
*   **Define CLI Commands**:
    *   `doctor`: A command to check the environment, OpenAI API key, and rate limits.
    *   `generate`: A command to generate documentation, supporting various options to control the generation process.
*   **Define Command Options**: Specifies all available flags and arguments for the `generate` command, such as `--since`, `--output`, `--only`, `--max-files`, `--language`, etc.
*   **Parse Arguments**: Uses Commander.js to parse the arguments provided by the user on the command line.
*   **Normalize Options**: Converts raw command-line option values to their correct data types (e.g., string to number, string to boolean) and applies default values if options are not provided or are invalid.
*   **Dispatch Actions**: Based on the command invoked by the user, it calls the corresponding asynchronous function (e.g., `runDoctor` for the `doctor` command, `generateDocs` for the `generate` command) with the processed options.

## Main Files
*   `src/cli.ts`: This file itself acts as the main entry point for the CLI.
*   `src/commands/generate.ts`: Provides the `generateDocs` function, which is invoked by the `generate` command.
*   `src/commands/doctor.ts`: Provides the `runDoctor` function, which is dynamically imported and invoked by the `doctor` command.
*   `node_modules/commander`: The third-party library used for building the command-line interface.
*   `node_modules/dotenv`: The third-party library used for loading environment variables.

## Execution Flow
1.  **Application Start**: When `cli.ts` is executed (e.g., `ai-doc-agent`), it first loads environment variables from any `.env` files using `import "dotenv/config";`.
2.  **CLI Program Setup**: A new Commander `Command` instance is created and configured with the application's name, description, and version.
3.  **Command Definitions**:
    *   The `doctor` command is defined, specifying its description and an action that dynamically imports and executes `runDoctor()` from `src/commands/doctor.ts`.
    *   The `generate` command is defined with a comprehensive set of options (e.g., `since`, `output`, `only`, `max-files`, `max-chars`, `module`, `max-modules`, `vietnamese`, `language`).
4.  **Argument Parsing**: `program.parse()` is called to parse the arguments provided by the user on the command line.
5.  **Action Execution**:
    *   **If `ai-doc-agent doctor` is run**: The action associated with the `doctor` command is executed. This involves an `await import("./commands/doctor")` followed by `await runDoctor()`.
    *   **If `ai-doc-agent generate [options]` is run**: The action for the `generate` command is executed:
        *   It normalizes all received options:
            *   String options (`only`, `output`, `language`, `since`, `module`) are cast to `String`.
            *   Numeric options (`maxFiles`, `maxChars`, `maxModules`) are cast to `Number`, with `Number.isFinite` checks to ensure valid numbers and apply default values if invalid.
            *   The `vietnamese` flag is cast to `Boolean`.
            *   The `language` option is explicitly normalized to either `"vi"` or `"en"`, defaulting to `"en"`.
        *   Finally, the `generateDocs` function from `src/commands/generate.ts` is called with the fully processed and normalized options object.
6.  **Program Exit**: After the chosen command's action completes, the CLI program terminates.

## Edge Cases / Constraints
*   **Environment Dependency**: The application's functionality, particularly for interacting with APIs like OpenAI, relies heavily on environment variables being correctly loaded (e.g., `OPENAI_API_KEY`).
*   **Dynamic Import for `doctor`**: The `runDoctor` function is dynamically imported, which defers loading its module until the `doctor` command is actually used.
*   **Option Validation and Defaults**:
    *   Numeric options (`maxFiles`, `maxChars`, `maxModules`) include explicit checks using `Number.isFinite`. If a non-finite number (e.g., `NaN`) is provided, or if the option is missing, hardcoded default values are applied.
    *   The `--only` option expects specific string values (`architecture`, `modules`, `all`), though the code uses `(only as any)`.
    *   The `--language` option has strict normalization to `vi` or `en`, defaulting to `en` for any other input.
*   **Hardcoded Version**: The application version (`0.1.12`) is hardcoded in this file.
*   **Fixed Command Structure**: New core features would require adding new top-level commands or options within existing commands defined in this module.
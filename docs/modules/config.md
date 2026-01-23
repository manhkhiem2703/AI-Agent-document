# config

## Purpose
The `config` module is responsible for managing environment-specific configuration variables, primarily focusing on loading and providing access to key environment variables required by the application.

## Responsibilities
- Load environment variables at runtime using `dotenv`.
- Provide a centralized configuration object (`env`) that exposes required environment variables for use across the application.
- Apply default values for configuration variables when applicable (e.g., defaulting the model name if not specified).

## Main Files
- `src/config/env.ts`: Loads environment variables and exports the `env` configuration object.

## Execution Flow
1. Upon import, the module loads environment variables from a `.env` file or the system environment using the `dotenv/config` package.
2. The module exports an `env` object:
   - `openaiKey` is extracted from the environment variable `OPENAI_API_KEY`. The exclamation mark (`!`) asserts that this value is expected to be defined.
   - `model` is obtained from the environment variable `MODEL`. If `MODEL` is not set, it defaults to the string `"gpt-4.1-mini"`.

## Edge Cases / Constraints
- The `openaiKey` is assumed to always be defined in the environment (`process.env.OPENAI_API_KEY!`). If it is undefined at runtime, this will lead to a runtime error.
- If the `MODEL` environment variable is not provided, the module uses `"gpt-4.1-mini"` as a fallback default model name.
- No validation or error handling is implemented beyond the non-null assertion for `openaiKey`.
The `ai-doc-agent` is a Command Line Interface (CLI) tool designed to automate the generation of project documentation (architecture and module-level) using Large Language Models (LLMs). It interacts with various AI providers, scans project files, and organizes the output into markdown documents.

## Architecture Overview

The `ai-doc-agent` follows a modular architecture, clearly separating concerns like CLI handling, file scanning, AI interaction, caching, and document writing.

### 1. CLI and Command Execution
*   **`src/cli.ts`**: This is the main entry point of the application. It uses the `commander` library to define and parse CLI commands and options. It orchestrates the execution of either the `doctor` or `generate` commands based on user input.
*   **`src/commands/doctor.ts`**: Implements the `doctor` command. Its responsibility is to perform pre-flight checks, verifying the Node.js environment, the presence and validity of required API keys (e.g., `OPENAI_API_KEY`), and connectivity to the configured AI service.
*   **`src/commands/generate.ts`**: Implements the `generate` command. This is the core orchestrator for documentation generation. It coordinates all other components (scanners, analyzers, LLM client, cache, writers) to produce the desired documentation.

### 2. Configuration and Environment
*   **`src/config/env.ts`**: Handles environment variable loading and provides a centralized place to access configuration values such as API keys and the default LLM model. It leverages `dotenv` for environment variable management.

### 3. File Scanning and Preparation
This set of modules is responsible for identifying, reading, and organizing relevant source code files.
*   **`src/git/gitUtils.ts`**: Provides utilities to interact with Git, specifically to identify files that have changed since a particular commit. This enables "incremental" documentation generation.
*   **`src/scanner/fileScanner.ts`**: Scans the entire project directory to discover relevant source code files (e.g., `.ts`, `.tsx`, `.js`, `.jsx`).
*   **`src/scanner/contentReader.ts`**: A simple utility to read the content of a given file.
*   **`src/scanner/moduleDetector.ts`**: Analyzes the file structure and content to identify logical modules or feature areas within the project, which are then documented independently.
*   **`src/scanner/fileRanker.ts`**: Prioritizes or ranks files based on certain criteria (not detailed in provided code, but implied purpose is to select the most relevant files for LLM input within token limits). This helps in building focused payloads for the LLM.

### 4. LLM Interaction Layer
This layer abstracts away the complexities of interacting with different Large Language Models.
*   **`src/llm/openaiClient.ts`**: Manages the connection and communication with various LLM providers (OpenAI, Groq, Ollama (OpenAI-compatible), and Google Gemini). It dynamically initializes the correct client based on the `AI_PROVIDER` environment variable. It includes robust error handling, specifically for rate limiting (HTTP 429 errors), with exponential backoff and retry mechanisms.

### 5. Documentation Analyzers
These modules are responsible for crafting the specific prompts for the LLM based on the type of documentation requested.
*   **`src/analyzers/architecture.ts`**: Formulates the prompt for generating the high-level architecture overview. It takes the project structure and selected source code files as input.
*   **`src/analyzers/modules.ts`**: Formulates the prompt for generating documentation for a specific module. It includes the module name, a list of its files, and their source code.

### 6. Caching Mechanism
*   **`src/cache/docCache.ts`**: Implements a caching system to store previously generated documentation. It uses SHA1 hashes of the input (kind, name, file list, payload) as cache keys. This prevents redundant LLM calls for unchanged source code, improving efficiency and reducing costs.

### 7. Documentation Writers
*   **`src/writers/markdownWriter.ts`**: Responsible for taking the generated markdown content from the LLM and writing it to files in the specified output directory. It also handles creating subdirectories (e.g., for module documentation).

## Data Flow and Execution (Generate Command)

1.  **Initialization**: The `generateDocs` function in `src/commands/generate.ts` receives user options (e.g., `since`, `output`, `only`, `maxFiles`, `language`).
2.  **File Gathering**:
    *   If `since` option is provided, `gitUtils.ts` is used to get changed files.
    *   Otherwise, `fileScanner.ts` scans the entire project.
3.  **File Ranking**: `fileRanker.ts` processes the collected files.
4.  **Payload Construction**: `buildPayload` in `src/commands/generate.ts` reads content for a subset of ranked files (`contentReader.ts`) and truncates it based on `maxFiles` and `maxChars` options to fit within LLM token limits.
5.  **Architecture Documentation (if requested)**:
    *   A cache key is generated (`docCache.ts`).
    *   The cache is checked (`docCache.ts`).
    *   If not cached, `analyzers/architecture.ts` is called with the project tree and the constructed payload.
    *   `analyzers/architecture.ts` sends the prompt to `llm/openaiClient.ts`.
    *   The LLM response is received, cached, and then written to `architecture.md` (or `architecture.vi.md`) by `markdownWriter.ts`.
    *   If `vietnamese` option is enabled and `language` is English, the English content is translated to Vietnamese using the LLM.
6.  **Module Documentation (if requested)**:
    *   `moduleDetector.ts` identifies logical modules.
    *   The agent iterates through detected modules (respecting `maxModules` and `module` options).
    *   For each module:
        *   Its files are ranked (`fileRanker.ts`) and a payload is built.
        *   A cache key is generated, and the cache is checked.
        *   If not cached, `analyzers/modules.ts` is called with the module details and payload.
        *   `analyzers/modules.ts` sends the prompt to `llm/openaiClient.ts`.
        *   The LLM response is received, cached, and then written to `<moduleName>.md` (or `<moduleName>.vi.md`) within a `modules` subdirectory by `markdownWriter.ts`.
        *   If `vietnamese` option is enabled and `language` is English, the English content is translated to Vietnamese using the LLM.
7.  **Completion**: The process finishes, informing the user about skipped modules if any.

## External Integrations

*   **Git**: Used for identifying changed files.
*   **Commander.js**: For building the command-line interface.
*   **Dotenv**: For loading environment variables.
*   **OpenAI SDK / Google Generative AI SDK**: For interacting with various Large Language Models.
*   **File System (fs)**: For reading source files, managing cache, and writing documentation output.
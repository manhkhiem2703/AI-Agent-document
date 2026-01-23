# Architecture Overview

## Project Purpose

The project `ai-doc-agent` is an AI-powered documentation generator tool designed to automatically generate technical documentation from source code. It leverages large language models (LLMs) through an OpenAI client to extract meaningful architectural and module-level documentation by directly analyzing the codebase.

## Core Components and Responsibilities

- **CLI Interface (`src/cli.ts`)**  
  Provides the command-line interface for the tool. The main command is `generate`, which triggers documentation generation, optionally filtering changes since a given Git commit and specifying an output directory.

- **Documentation Generation (`src/commands/generate.ts`)**  
  Coordinates the entire process of scanning the project files, reading source code, analyzing architecture and modules, invoking LLM calls to generate documentation, and writing markdown files.

- **Project Scanning (`src/scanner/`)**  
  Contains utilities to scan and read project files:
  - `fileScanner.ts` scans for source code files while excluding irrelevant directories like `node_modules` and `dist`.
  - `contentReader.ts` reads file contents synchronously.
  - `moduleDetector.ts` determines logical modules by grouping files: files located under `src/<module>/` are assigned to that module; others default to a "shared" module.

- **Code Analysis and LLM Integration (`src/analyzers/`)**  
  Uses the OpenAI client to prompt the language model for documentation generation:
  - `architecture.ts` generates high-level architecture documentation by providing a tree and sample source files to the model.
  - `modules.ts` generates detailed documentation per module, structured by purpose, responsibilities, files involved, execution flow, and edge cases.

- **OpenAI Client Wrapper (`src/llm/openaiClient.ts`)**  
  Wraps OpenAI SDK, managing API key config and sending chat-completion requests to the specified GPT model.

- **Git Utilities (`src/git/gitUtils.ts`)**  
  Provides helper to get changed files since a specified commit using `git diff`, allowing incremental documentation.

- **Documentation Writer (`src/writers/markdownWriter.ts`)**  
  Persists generated markdown documents to disk, creating directories as needed.

## Execution Flow

1. **Command Invocation:**  
   User runs `ai-doc-agent generate` CLI command, optionally specifying a Git commit (`--since`) and output directory (`--output`).

2. **File Collection:**  
   - If `--since` is specified, only files changed since the commit are considered, filtered to source files.
   - Otherwise, the entire project is scanned for relevant files.

3. **Architecture Documentation Generation:**  
   - A file tree list and source code snippets (up to 25 files) are prepared as input.
   - The architecture analyzer sends these inputs to the LLM to generate a high-level markdown architecture overview.
   - The output is saved as `architecture.md` in the output directory.

4. **Module Detection and Documentation:**  
   - Files are grouped into modules based on their path structure under `src/`.
   - For each module, up to 20 files' code snippets are sent to the LLM with a detailed prompt for module-level documentation.
   - Generated module docs are saved under `{output}/modules/{moduleName}.md`.

5. **Completion:**  
   Upon finishing all documents, status messages are logged, indicating successful generation.

## Assumptions & Constraints

- The module detection logic assumes the first directory under `src/` corresponds to a module name; files not fitting this pattern are grouped into a module named `shared`.
- The system limits code sample input size by slicing to 25 files for architecture and 20 files per module to control prompt length.
- The OpenAI model is configurable via environment variables (`OPENAI_API_KEY` and `MODEL`), defaulting to `"gpt-4.1-mini"` if not set.
- Documentation generated is strictly markdown, suitable for static site generation or manual review.
- Git diff analysis only considers files with `.ts, .tsx, .js, .jsx` extensions.

## Summary

`ai-doc-agent` is structured as a modular, extensible tool for generating architecture and module documentation by directly querying a large language model with source code context. It combines project scanning, module inference, GPT-powered analysis, and markdown output generation to automate and accelerate documentation for codebases.
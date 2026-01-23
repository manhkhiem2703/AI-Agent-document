# Architecture Overview

This document provides a high-level overview of the project's architecture, outlining its core components and their interactions. The project appears to be an AI-powered documentation agent designed to generate and manage documentation, primarily from source code.

## 1. Project Purpose

The primary goal of this project is to automate the generation of documentation. It leverages source code analysis, Git integration, and Large Language Models (LLMs) to produce comprehensive documentation, outputted in Markdown format.

## 2. Core Components

The system is structured into several distinct components, each responsible for a specific set of functionalities.

### 2.1 Command-Line Interface (CLI)

*   **`src/cli.ts`**: The main entry point for interacting with the application via the command line. It orchestrates the execution of various commands.
*   **`src/commands/doctor.ts`**: Implements a diagnostic or health-check command, likely for verifying the environment or system setup.
*   **`src/commands/generate.ts`**: Implements the core command for initiating the documentation generation process.

### 2.2 Configuration

*   **`src/config/env.ts`**: Manages environment-specific configurations. It loads environment variables (e.g., `OPENAI_API_KEY`) using `dotenv` and provides access to crucial settings such as the OpenAI API key and the desired LLM model (defaulting to `gpt-4.1-mini`).

### 2.3 Git Utilities

*   **`src/git/gitUtils.ts`**: Provides utility functions for interacting with Git repositories.
    *   `getChangedFiles(since?: string)`: Identifies files that have changed since a specified Git reference (e.g., a commit hash or branch). It specifically filters for TypeScript, TSX, JavaScript, and JSX files. This is crucial for focused or incremental documentation generation.

### 2.4 Scanner

This component is responsible for identifying, reading, and processing source code files.

*   **`src/scanner/fileScanner.ts`**: Scans the file system to discover relevant files.
*   **`src/scanner/contentReader.ts`**: Reads the content of identified files.
*   **`src/scanner/fileRanker.ts`**: (Assumption: This component likely assigns a relevance or importance score to files, possibly for prioritization in documentation generation or analysis).
*   **`src/scanner/moduleDetector.ts`**: Identifies and extracts module-level information from the scanned source code.

### 2.5 Analyzers

These components process the data gathered by the scanner to extract meaningful insights.

*   **`src/analyzers/architecture.ts`**: Analyzes the project's structure to infer and describe its overall architecture.
*   **`src/analyzers/modules.ts`**: Analyzes individual modules, extracting details about their responsibilities, dependencies, and interfaces.

### 2.6 LLM Integration

*   **`src/llm/openaiClient.ts`**: Provides an interface for interacting with the OpenAI API. This component is responsible for sending prompts to and receiving responses from Large Language Models for tasks like content generation, summarization, or rephrasing, leveraging the configured `openaiKey` and `model`.

### 2.7 Cache

*   **`src/cache/docCache.ts`**: (Assumption: This component likely stores previously generated documentation fragments or analysis results to improve performance and avoid redundant processing).

### 2.8 Writers

*   **`src/writers/markdownWriter.ts`**: Responsible for formatting and outputting the generated documentation in Markdown format.

## 3. High-Level Data Flow

1.  A user invokes a command (e.g., `generate`) via the **CLI**.
2.  The command utilizes **Git Utilities** to identify relevant changed source files, or scans the entire project.
3.  The **Scanner** component then reads the content of these files, potentially ranks them, and detects modules within them.
4.  The processed file and module data is passed to the **Analyzers** (e.g., `architecture.ts`, `modules.ts`) to extract architectural patterns and module-specific details.
5.  Based on the analysis, prompts are constructed and sent to the **LLM Integration** component, which communicates with the OpenAI API.
6.  The responses from the LLM, along with the analyzed data, might be stored in the **Cache** for future use.
7.  Finally, the **Writers** component formats the generated content into Markdown and saves it as documentation.
8.  Throughout this process, the **Configuration** component provides necessary settings like API keys and model names.

## 4. Technology Stack (Inferred)

*   **Primary Language**: TypeScript
*   **Runtime**: Node.js
*   **Version Control Integration**: Git
*   **AI/ML**: OpenAI API (Large Language Models)
*   **Configuration Management**: `dotenv`
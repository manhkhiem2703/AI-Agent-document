# analyzers

## Purpose
The `analyzers` module is designed to generate documentation by analyzing the project structure and source code. It communicates with a large language model (LLM) to produce structured markdown documentation for either overall architecture or specific modules/features within a codebase.

## Responsibilities
- Generate an architecture overview document based on the provided project tree and source files.
- Generate detailed documentation for individual modules/features by analyzing their related files and source code.
- Formulate prompts following a strict policy to avoid inventing features and clearly mark any assumptions when information is unclear.
- Interact with the underlying LLM client to request documentation output in markdown format.

## Main Files
- `architecture.ts`: Contains `generateArchitectureDoc` function to create high-level architecture documentation.
- `modules.ts`: Contains `generateModuleDocs` function to create detailed documentation for a single module/feature.

## Execution Flow
1. For Architecture Documentation (`generateArchitectureDoc`):
   - Input: a string representation of the project directory tree and source code files.
   - Constructs a prompt emphasizing rules and goals.
   - Sends the prompt to the LLM client (`askLLM`).
   - Receives and returns the markdown-formatted architecture documentation.

2. For Module Documentation (`generateModuleDocs`):
   - Input: module name, list of files, and source code related to the module.
   - Constructs a prompt that specifies a structured document format including purpose, responsibilities, main files, execution flow, and edge cases/constraints.
   - Queries the LLM client with the prompt.
   - Receives structured markdown documentation tailored to the module.

## Edge Cases / Constraints
- The module relies entirely on the accuracy of the provided source code and file structure strings; incomplete or inaccurate inputs may limit documentation quality.
- The LLM output is assumed to be trustworthy according to the rules, but the module cannot verify the correctness of the generated documentation.
- Assumptions must be explicitly marked in documentation if the LLM encounters unclear or missing information.
- No additional features beyond generating architecture overview and module-specific documentation are present.
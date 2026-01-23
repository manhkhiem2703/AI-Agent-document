# analyzers

## Purpose
The `analyzers` module is designed to generate various types of documentation (architecture overviews and module-specific documentation) by leveraging a Large Language Model (LLM). Its primary goal is to automate and assist in the documentation process, taking source code and project structure as input and producing human-readable documentation.

## Responsibilities
The `analyzers` module is responsible for:
*   Constructing specific prompts for an LLM based on the type of documentation requested (architecture or module-specific).
*   Facilitating the generation of architecture documentation for an entire project, given its file tree and source code.
*   Facilitating the generation of detailed documentation for a specific module, given its name, file list, and source code.
*   Supporting documentation generation in both English and Vietnamese, based on user preference.
*   Interfacing with an external LLM client (`askLLM`) to obtain the generated documentation.

## Main Files

*   **`src/analyzers/architecture.ts`**:
    *   Contains the `generateArchitectureDoc` function.
    *   This function is responsible for creating a prompt specifically tailored for generating an architectural overview of a project. It takes the project file tree and all source code as input.
*   **`src/analyzers/modules.ts`**:
    *   Contains the `generateModuleDocs` function.
    *   This function is responsible for creating a prompt tailored for generating documentation for a single, specific module. It takes the module name, its file list, and its source code as input.

## Execution Flow

1.  **Function Call**: Either `generateArchitectureDoc` or `generateModuleDocs` is called with the necessary parameters (e.g., `tree`, `files` for architecture; `moduleName`, `fileList`, `sourceCode` for modules) and an optional `language` preference.
2.  **Language Instruction**: Based on the `language` parameter, a specific instruction (English or Vietnamese) is added to the prompt.
3.  **Prompt Construction**: A detailed prompt is dynamically constructed. This prompt includes:
    *   Rules for the AI Documentation Agent.
    *   The language instruction.
    *   The specific goal (architecture overview or module documentation).
    *   Relevant project context (project structure and source code for architecture; module name, files, and source code for modules).
    *   A desired output format (Markdown only).
4.  **LLM Interaction**: The constructed prompt is then passed to the `askLLM` function (imported from `../llm/openaiClient`).
5.  **Documentation Generation**: The `askLLM` function communicates with an external LLM service, which processes the prompt and returns the generated documentation.
6.  **Return Value**: The generated documentation (as a string) is returned by the `generateArchitectureDoc` or `generateModuleDocs` function.

## Edge Cases / Constraints

*   **LLM Dependency**: The module's functionality is entirely dependent on the `askLLM` function successfully communicating with and receiving a response from the underlying Large Language Model. Any issues with the LLM service (e.g., availability, rate limits, errors) will affect this module.
*   **Input Quality**: The quality and accuracy of the generated documentation heavily rely on the quality and completeness of the input data (`tree`, `files`, `moduleName`, `fileList`, `sourceCode`). Inaccurate or incomplete inputs may lead to inaccurate or incomplete documentation.
*   **LLM Hallucinations**: As with any LLM interaction, there's a possibility of the LLM "inventing features" or providing inaccurate information, despite explicit instructions in the prompt to avoid this.
*   **Language Support**: Currently supports English and Vietnamese for documentation output. Other languages are not explicitly handled.
*   **Output Format**: The generated documentation is expected to be in Markdown format, as specified in the internal prompts.
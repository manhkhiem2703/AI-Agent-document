import { askLLM } from "../llm/openaiClient";

export async function generateModuleDocs(
  moduleName: string,
  fileList: string,
  sourceCode: string
) {
  const prompt = `
You are an AI Documentation Agent.

RULES:
- Code is the single source of truth
- Do NOT invent features
- If unclear, explicitly mark assumptions

GOAL:
Generate documentation for ONE module / feature.

MODULE NAME:
${moduleName}

FILES:
${fileList}

SOURCE CODE:
${sourceCode}

DOCUMENT STRUCTURE:
# ${moduleName}

## Purpose
## Responsibilities
## Main Files
## Execution Flow
## Edge Cases / Constraints

OUTPUT:
Markdown only.
`;

  return askLLM(prompt);
}

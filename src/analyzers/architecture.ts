import { askLLM } from "../llm/openaiClient";

export async function generateArchitectureDoc(
  tree: string,
  files: string
) {
  const prompt = `
You are an AI Documentation Agent.

RULES:
- Code is the single source of truth
- Do NOT invent features
- If unclear, mark assumptions clearly

GOAL:
Generate Architecture Overview documentation.

PROJECT STRUCTURE:
${tree}

SOURCE CODE:
${files}

OUTPUT:
Markdown only.
`;

  return askLLM(prompt);
}

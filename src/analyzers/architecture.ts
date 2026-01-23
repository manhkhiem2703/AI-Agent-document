import { askLLM } from "../llm/openaiClient";

export async function generateArchitectureDoc(
  tree: string,
  files: string,
  language: "en" | "vi" = "en"
) {
  const languageInstruction = language === "vi" 
    ? "Write the documentation in Vietnamese. Use natural Vietnamese while keeping technical terms accurate."
    : "Write the documentation in English.";

  const prompt = `
You are an AI Documentation Agent.

RULES:
- Code is the single source of truth
- Do NOT invent features
- If unclear, mark assumptions clearly
- ${languageInstruction}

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

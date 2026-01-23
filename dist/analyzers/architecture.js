"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateArchitectureDoc = generateArchitectureDoc;
const openaiClient_1 = require("../llm/openaiClient");
async function generateArchitectureDoc(tree, files, language = "en") {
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
    return (0, openaiClient_1.askLLM)(prompt);
}

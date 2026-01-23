"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateArchitectureDoc = generateArchitectureDoc;
const openaiClient_1 = require("../llm/openaiClient");
async function generateArchitectureDoc(tree, files) {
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
    return (0, openaiClient_1.askLLM)(prompt);
}

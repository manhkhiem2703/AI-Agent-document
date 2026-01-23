"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateModuleDocs = generateModuleDocs;
const openaiClient_1 = require("../llm/openaiClient");
async function generateModuleDocs(moduleName, fileList, sourceCode, language = "en") {
    const languageInstruction = language === "vi"
        ? "Write the documentation in Vietnamese. Use natural Vietnamese while keeping technical terms accurate."
        : "Write the documentation in English.";
    const prompt = `
You are an AI Documentation Agent.

RULES:
- Code is the single source of truth
- Do NOT invent features
- If unclear, explicitly mark assumptions
- ${languageInstruction}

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
    return (0, openaiClient_1.askLLM)(prompt);
}

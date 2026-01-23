"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openai = void 0;
exports.askLLM = askLLM;
const openai_1 = __importDefault(require("openai"));
// Support multiple AI providers
const provider = process.env.AI_PROVIDER || "openai";
const apiKey = process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY;
if (!apiKey && provider !== "ollama") {
    throw new Error("Missing API key.\n" +
        "For OpenAI: export OPENAI_API_KEY=\"sk-xxxx\"\n" +
        "For Groq: export GROQ_API_KEY=\"gsk_xxxx\"\n" +
        "For Gemini: export GEMINI_API_KEY=\"xxxx\"\n" +
        "For Ollama: export AI_PROVIDER=\"ollama\"\n");
}
// Initialize client based on provider
let client;
if (provider === "groq") {
    client = new openai_1.default({
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1"
    });
}
else if (provider === "ollama") {
    client = new openai_1.default({
        apiKey: "ollama", // dummy key for ollama
        baseURL: "http://localhost:11434/v1"
    });
}
else {
    client = new openai_1.default({ apiKey });
}
exports.openai = client;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/**
 * askLLM with:
 * - retry on 429 using retry-after headers
 * - fail gracefully if retry-after is extremely long (token budget exhausted)
 */
async function askLLM(prompt, maxRetries = 5) {
    const provider = process.env.AI_PROVIDER || "openai";
    // Default models for each provider
    const defaultModels = {
        openai: "gpt-4o-mini",
        groq: "llama-3.1-70b-versatile",
        ollama: "llama3.1:8b",
        gemini: "gemini-1.5-flash"
    };
    const model = process.env.MODEL || defaultModels[provider] || "gpt-4o-mini";
    let attempt = 0;
    while (true) {
        try {
            const res = await exports.openai.chat.completions.create({
                model,
                messages: [{ role: "user", content: prompt }],
            });
            return res.choices[0].message.content ?? "";
        }
        catch (err) {
            attempt++;
            const status = err?.status;
            const headers = err?.headers || {};
            const retryAfterMs = Number(headers["retry-after-ms"]) ||
                (Number(headers["retry-after"]) || 0) * 1000;
            if (status === 429) {
                // If retry-after is huge => org quota/token budget exhausted for a long window.
                if (retryAfterMs && retryAfterMs > 120000) {
                    throw new Error([
                        "Rate limited (429) due to token/request limits.",
                        `Retry-After is very long: ~${Math.ceil(retryAfterMs / 1000)}s.`,
                        "",
                        "Fix suggestions:",
                        "- Switch to free provider:",
                        "  export AI_PROVIDER=ollama (run: ollama pull llama3.1:8b)",
                        "  export AI_PROVIDER=groq (get free key: https://console.groq.com)",
                        "- Reduce input size:",
                        "  ai-doc-agent generate --only architecture --max-files 5 --max-chars 30000",
                        "- Or run modules separately:",
                        "  ai-doc-agent generate --only modules --max-files 4 --max-chars 25000",
                    ].join("\n"));
                }
                if (attempt <= maxRetries) {
                    const wait = retryAfterMs || 20000;
                    console.warn(`⚠️ Rate limited (429). Retrying in ${Math.ceil(wait / 1000)}s... (${attempt}/${maxRetries})`);
                    await sleep(wait);
                    continue;
                }
            }
            // Non-429 or exceeded retries
            throw err;
        }
    }
}

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openai = void 0;
exports.askLLM = askLLM;
const openai_1 = __importDefault(require("openai"));
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY.\n" +
        "Set it before running:\n" +
        '  export OPENAI_API_KEY="sk-xxxx"\n');
}
exports.openai = new openai_1.default({ apiKey });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/**
 * askLLM with:
 * - retry on 429 using retry-after headers
 * - fail gracefully if retry-after is extremely long (token budget exhausted)
 */
async function askLLM(prompt, maxRetries = 5) {
    const model = process.env.MODEL || "gpt-4.1-mini";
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
                        "- Reduce input size:",
                        "  ai-doc-agent generate --only architecture --max-files 5 --max-chars 30000",
                        "- Or run modules separately:",
                        "  ai-doc-agent generate --only modules --max-files 4 --max-chars 25000",
                        "- Or increase your OpenAI limits / add billing on your OpenAI account.",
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

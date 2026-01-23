"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runDoctor = runDoctor;
const openai_1 = __importDefault(require("openai"));
async function runDoctor() {
    console.log("🩺 AI Doc Agent — Doctor\n");
    // ---------- Node & Platform ----------
    console.log(`✔ Node.js version: ${process.version}`);
    console.log(`✔ Platform: ${process.platform} (${process.arch})`);
    // ---------- API Key ----------
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        console.error("\n❌ OPENAI_API_KEY not found");
        console.error("👉 export OPENAI_API_KEY=sk-xxxx\n");
        process.exit(1);
    }
    console.log("✔ OPENAI_API_KEY: detected");
    // ---------- Model ----------
    const model = process.env.MODEL || "gpt-4.1-mini";
    console.log(`✔ Model: ${model}`);
    // ---------- OpenAI connectivity ----------
    console.log("\n🔎 OpenAI connectivity check...");
    try {
        const client = new openai_1.default({ apiKey });
        // cực nhẹ: không sinh token đáng kể
        await client.models.retrieve(model);
        console.log("✔ OpenAI API reachable");
        console.log("✔ Rate limit OK (basic check)");
        console.log("\n✅ Doctor check passed\n");
    }
    catch (err) {
        console.error("\n❌ OpenAI API check failed");
        if (err?.status === 401) {
            console.error("👉 Invalid API key");
        }
        else if (err?.status === 429) {
            console.error("👉 Rate limited / quota exceeded");
        }
        else {
            console.error(err?.message || err);
        }
        console.error("\n❌ Doctor check failed\n");
        process.exit(1);
    }
}

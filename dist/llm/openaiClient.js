"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openai = void 0;
exports.askLLM = askLLM;
const openai_1 = __importDefault(require("openai"));
const env_1 = require("../config/env");
exports.openai = new openai_1.default({
    apiKey: env_1.env.openaiKey
});
async function askLLM(prompt) {
    const res = await exports.openai.chat.completions.create({
        model: env_1.env.model,
        messages: [{ role: "user", content: prompt }]
    });
    return res.choices[0].message.content;
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
require("dotenv/config");
exports.env = {
    openaiKey: process.env.OPENAI_API_KEY,
    model: process.env.MODEL || "gpt-4.1-mini"
};

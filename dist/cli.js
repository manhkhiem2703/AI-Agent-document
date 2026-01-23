#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const commander_1 = require("commander");
const generate_1 = require("./commands/generate");
const program = new commander_1.Command();
program
    .command("doctor")
    .description("Check environment, OpenAI API key, and rate limits")
    .action(async () => {
    const { runDoctor } = await Promise.resolve().then(() => __importStar(require("./commands/doctor")));
    await runDoctor();
});
program
    .name("ai-doc-agent")
    .description("AI-powered documentation generator")
    .version("0.1.12");
program
    .command("generate")
    .option("--since <commit>", "Only analyze changes since commit")
    .option("--output <dir>", "Docs output directory", "docs")
    .option("--only <part>", "architecture|modules|all", "all")
    .option("--max-files <n>", "Max files included per LLM request", "8")
    .option("--max-chars <n>", "Max characters included per LLM request", "60000")
    .option("--module <name>", "Only generate docs for a specific module")
    .option("--max-modules <n>", "Max modules to generate in one run", "3")
    .option("--vietnamese", "Generate Vietnamese version alongside English")
    .option("--language <lang>", "Generate docs in specific language (en|vi)", "en")
    .action(async (opts) => {
    // normalize options
    const only = String(opts.only ?? "all");
    const maxFiles = Number(opts.maxFiles ?? 8);
    const maxChars = Number(opts.maxChars ?? 60000);
    const maxModules = Number(opts.maxModules ?? 3);
    const vietnamese = Boolean(opts.vietnamese);
    const language = String(opts.language ?? "en");
    await (0, generate_1.generateDocs)({
        since: opts.since,
        output: opts.output,
        only: only ?? "all",
        maxFiles: Number.isFinite(maxFiles) ? maxFiles : 8,
        maxChars: Number.isFinite(maxChars) ? maxChars : 60000,
        module: opts.module ? String(opts.module) : undefined,
        maxModules: Number.isFinite(maxModules) ? maxModules : 3,
        vietnamese,
        language: language === "vi" ? "vi" : "en",
    });
});
program.parse();

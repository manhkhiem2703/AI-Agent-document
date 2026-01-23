#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const commander_1 = require("commander");
const generate_1 = require("./commands/generate");
const program = new commander_1.Command();
program
    .name("ai-doc-agent")
    .description("AI-powered documentation generator")
    .version("0.1.0");
program
    .command("generate")
    .option("--since <commit>", "Only analyze changes since commit")
    .option("--output <dir>", "Docs output directory", "docs")
    .option("--only <part>", "architecture|modules|all", "all")
    .option("--max-files <n>", "Max files included per LLM request", "8")
    .option("--max-chars <n>", "Max characters included per LLM request", "60000")
    .option("--module <name>", "Only generate docs for a specific module")
    .option("--max-modules <n>", "Max modules to generate in one run", "3")
    .action(async (opts) => {
    // normalize options
    const only = String(opts.only ?? "all");
    const maxFiles = Number(opts.maxFiles ?? 8);
    const maxChars = Number(opts.maxChars ?? 60000);
    const maxModules = Number(opts.maxModules ?? 3);
    await (0, generate_1.generateDocs)({
        since: opts.since,
        output: opts.output,
        only: only ?? "all",
        maxFiles: Number.isFinite(maxFiles) ? maxFiles : 8,
        maxChars: Number.isFinite(maxChars) ? maxChars : 60000,
        module: opts.module ? String(opts.module) : undefined,
        maxModules: Number.isFinite(maxModules) ? maxModules : 3,
    });
});
program.parse();

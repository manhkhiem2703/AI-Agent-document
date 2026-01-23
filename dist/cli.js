#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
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
    .action(generate_1.generateDocs);
program.parse();

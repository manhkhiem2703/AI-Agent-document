#!/usr/bin/env node

import { Command } from "commander";
import { generateDocs } from "./commands/generate";

const program = new Command();

program
  .name("ai-doc-agent")
  .description("AI-powered documentation generator")
  .version("0.1.0");

program
  .command("generate")
  .option("--since <commit>", "Only analyze changes since commit")
  .option("--output <dir>", "Docs output directory", "docs")
  .action(generateDocs);

program.parse();

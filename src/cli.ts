#!/usr/bin/env node
import "dotenv/config";

import { Command } from "commander";
import { generateDocs } from "./commands/generate";

const program = new Command();
program
  .command("doctor")
  .description("Check environment, OpenAI API key, and rate limits")
  .action(async () => {
    const { runDoctor } = await import("./commands/doctor");
    await runDoctor();
  });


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

    await generateDocs({
      since: opts.since,
      output: opts.output,
      only: (only as any) ?? "all",
      maxFiles: Number.isFinite(maxFiles) ? maxFiles : 8,
      maxChars: Number.isFinite(maxChars) ? maxChars : 60000,
      module: opts.module ? String(opts.module) : undefined,
      maxModules: Number.isFinite(maxModules) ? maxModules : 3,
    });
  });

program.parse();

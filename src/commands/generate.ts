import path from "path";
import { scanProject } from "../scanner/fileScanner";
import { readFile } from "../scanner/contentReader";
import { generateArchitectureDoc } from "../analyzers/architecture";
import { generateModuleDocs } from "../analyzers/modules";
import { writeDoc } from "../writers/markdownWriter";
import { getChangedFiles } from "../git/gitUtils";
import { detectModules } from "../scanner/moduleDetector";
import { rankFiles } from "../scanner/fileRanker";
import { getCacheKey, readCache, writeCache } from "../cache/docCache";


const truncate = (s: string, maxChars: number) =>
  s.length > maxChars ? s.slice(0, maxChars) + "\n\n...<truncated>" : s;

function buildPayload(files: string[], maxFiles: number, maxChars: number) {
  const raw = files
    .slice(0, maxFiles)
    .map((f) => `FILE: ${f}\n${readFile(f)}`)
    .join("\n\n");
  return truncate(raw, maxChars);
}

export async function generateDocs(options: {
  since?: string;
  output: string;
  only: "architecture" | "modules" | "all";
  maxFiles: number;
  maxChars: number;
  module?: string;
  maxModules: number;
}) {
  const root = process.cwd();

  const allFiles = options.since
    ? getChangedFiles(options.since).map((f) => path.join(root, f))
    : await scanProject(root);

  const only = options.only ?? "all";
  const maxFiles = Math.max(1, options.maxFiles ?? 8);
  const maxChars = Math.max(5_000, options.maxChars ?? 60_000);
  const maxModules = Math.max(1, options.maxModules ?? 3);

  // Rank files globally for architecture (better signal, lower token)
  const rankedAll = rankFiles(allFiles, root);

    // ---------- Architecture ----------
  if (only === "architecture" || only === "all") {
    const tree = allFiles.map((f) => path.relative(root, f)).join("\n");

    const architecturePayload = buildPayload(rankedAll, maxFiles, maxChars);

    const archCacheKey = getCacheKey({
      kind: "architecture",
      name: "architecture",
      fileList: tree,
      payload: architecturePayload,
    });

    const cachedArch = readCache(archCacheKey);
    const architecture =
      cachedArch ?? (await generateArchitectureDoc(tree, architecturePayload));

    if (cachedArch) {
      console.log("🧠 Cache hit: architecture");
    } else {
      writeCache(archCacheKey, architecture);
      console.log("🧠 Cache miss: architecture (generated)");
    }

    writeDoc(options.output, "architecture.md", architecture);
    console.log("📄 Architecture doc generated");
  }

  // ---------- Modules ----------
  if (only === "modules" || only === "all") {
    const modules = detectModules(allFiles, root);

    const entries = Object.entries(modules).filter(([name]) =>
      options.module ? name === options.module : true
    );

    const limitedEntries = entries.slice(0, maxModules);

    for (const [moduleName, moduleFiles] of limitedEntries) {
      const fileList = moduleFiles.map((f) => path.relative(root, f)).join("\n");

      const rankedModuleFiles = rankFiles(moduleFiles, root);
      const modulePayload = buildPayload(rankedModuleFiles, maxFiles, maxChars);

      const moduleCacheKey = getCacheKey({
        kind: "module",
        name: moduleName,
        fileList,
        payload: modulePayload,
      });

      const cachedModule = readCache(moduleCacheKey);
      const doc =
        cachedModule ?? (await generateModuleDocs(moduleName, fileList, modulePayload));

      if (cachedModule) {
        console.log(`🧠 Cache hit: module ${moduleName}`);
      } else {
        writeCache(moduleCacheKey, doc);
        console.log(`🧠 Cache miss: module ${moduleName} (generated)`);
      }

      writeDoc(path.join(options.output, "modules"), `${moduleName}.md`, doc);
      console.log(`📄 Module doc generated: ${moduleName}`);
    }

    if (entries.length > limitedEntries.length) {
      console.log(
        `ℹ️ Skipped ${entries.length - limitedEntries.length} modules due to --max-modules=${maxModules}. ` +
          `Re-run with higher limit or specify --module <name>.`
      );
    }
  }

  console.log("✅ Docs generation completed");
}

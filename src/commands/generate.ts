import path from "path";
import { scanProject } from "../scanner/fileScanner";
import { readFile } from "../scanner/contentReader";
import { generateArchitectureDoc } from "../analyzers/architecture";
import { generateModuleDocs } from "../analyzers/modules";
import { writeDoc } from "../writers/markdownWriter";
import { getChangedFiles } from "../git/gitUtils";
import { detectModules } from "../scanner/moduleDetector";

const truncate = (s: string, maxChars: number) =>
  s.length > maxChars ? s.slice(0, maxChars) + "\n\n...<truncated>" : s;

export async function generateDocs(options: {
  since?: string;
  output: string;
  only: "architecture" | "modules" | "all";
  maxFiles: number;
  maxChars: number;
}) {
  const root = process.cwd();

  const files = options.since
    ? getChangedFiles(options.since).map((f) => path.join(root, f))
    : await scanProject(root);

  const only = options.only ?? "all";
  const maxFiles = Math.max(1, options.maxFiles ?? 8);
  const maxChars = Math.max(5_000, options.maxChars ?? 60_000);

  // ---------- Architecture ----------
  if (only === "architecture" || only === "all") {
    const tree = files.map((f) => path.relative(root, f)).join("\n");

    // IMPORTANT: limit payload by file count + maxChars
    const architectureSourceRaw = files
      .slice(0, maxFiles)
      .map((f) => `FILE: ${f}\n${readFile(f)}`)
      .join("\n\n");

    const architectureSource = truncate(architectureSourceRaw, maxChars);

    const architecture = await generateArchitectureDoc(tree, architectureSource);
    writeDoc(options.output, "architecture.md", architecture);

    console.log("📄 Architecture doc generated");
  }

  // ---------- Modules ----------
  if (only === "modules" || only === "all") {
    const modules = detectModules(files, root);

    for (const [moduleName, moduleFiles] of Object.entries(modules)) {
      const fileList = moduleFiles.map((f) => path.relative(root, f)).join("\n");

      // IMPORTANT: limit payload by file count + maxChars
      const sourceRaw = moduleFiles
        .slice(0, maxFiles)
        .map((f) => `FILE: ${f}\n${readFile(f)}`)
        .join("\n\n");

      const source = truncate(sourceRaw, maxChars);

      const doc = await generateModuleDocs(moduleName, fileList, source);

      writeDoc(path.join(options.output, "modules"), `${moduleName}.md`, doc);
      console.log(`📄 Module doc generated: ${moduleName}`);
    }
  }

  console.log("✅ Docs generation completed");
}

import path from "path";
import { scanProject } from "../scanner/fileScanner";
import { readFile } from "../scanner/contentReader";
import { generateArchitectureDoc } from "../analyzers/architecture";
import { generateModuleDocs } from "../analyzers/modules";
import { writeDoc } from "../writers/markdownWriter";
import { getChangedFiles } from "../git/gitUtils";
import { detectModules } from "../scanner/moduleDetector";

export async function generateDocs(options: {
  since?: string;
  output: string;
}) {
  const root = process.cwd();

  const files = options.since
    ? getChangedFiles(options.since).map(f => path.join(root, f))
    : await scanProject(root);

  // ---------- Architecture ----------
  const tree = files
    .map(f => path.relative(root, f))
    .join("\n");

  const architectureSource = files
    .slice(0, 25)
    .map(f => `FILE: ${f}\n${readFile(f)}`)
    .join("\n\n");

  const architecture = await generateArchitectureDoc(
    tree,
    architectureSource
  );

  writeDoc(options.output, "architecture.md", architecture);

  // ---------- Modules ----------
  const modules = detectModules(files, root);

  for (const [moduleName, moduleFiles] of Object.entries(modules)) {
    const fileList = moduleFiles
      .map(f => path.relative(root, f))
      .join("\n");

    const source = moduleFiles
      .slice(0, 20)
      .map(f => `FILE: ${f}\n${readFile(f)}`)
      .join("\n\n");

    const doc = await generateModuleDocs(
      moduleName,
      fileList,
      source
    );

    writeDoc(
      path.join(options.output, "modules"),
      `${moduleName}.md`,
      doc
    );

    console.log(`📄 Module doc generated: ${moduleName}`);
  }

  console.log("✅ Docs generation completed");
}

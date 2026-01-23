"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDocs = generateDocs;
const path_1 = __importDefault(require("path"));
const fileScanner_1 = require("../scanner/fileScanner");
const contentReader_1 = require("../scanner/contentReader");
const architecture_1 = require("../analyzers/architecture");
const modules_1 = require("../analyzers/modules");
const markdownWriter_1 = require("../writers/markdownWriter");
const gitUtils_1 = require("../git/gitUtils");
const moduleDetector_1 = require("../scanner/moduleDetector");
const truncate = (s, maxChars) => s.length > maxChars ? s.slice(0, maxChars) + "\n\n...<truncated>" : s;
async function generateDocs(options) {
    const root = process.cwd();
    const files = options.since
        ? (0, gitUtils_1.getChangedFiles)(options.since).map((f) => path_1.default.join(root, f))
        : await (0, fileScanner_1.scanProject)(root);
    const only = options.only ?? "all";
    const maxFiles = Math.max(1, options.maxFiles ?? 8);
    const maxChars = Math.max(5000, options.maxChars ?? 60000);
    // ---------- Architecture ----------
    if (only === "architecture" || only === "all") {
        const tree = files.map((f) => path_1.default.relative(root, f)).join("\n");
        // IMPORTANT: limit payload by file count + maxChars
        const architectureSourceRaw = files
            .slice(0, maxFiles)
            .map((f) => `FILE: ${f}\n${(0, contentReader_1.readFile)(f)}`)
            .join("\n\n");
        const architectureSource = truncate(architectureSourceRaw, maxChars);
        const architecture = await (0, architecture_1.generateArchitectureDoc)(tree, architectureSource);
        (0, markdownWriter_1.writeDoc)(options.output, "architecture.md", architecture);
        console.log("📄 Architecture doc generated");
    }
    // ---------- Modules ----------
    if (only === "modules" || only === "all") {
        const modules = (0, moduleDetector_1.detectModules)(files, root);
        for (const [moduleName, moduleFiles] of Object.entries(modules)) {
            const fileList = moduleFiles.map((f) => path_1.default.relative(root, f)).join("\n");
            // IMPORTANT: limit payload by file count + maxChars
            const sourceRaw = moduleFiles
                .slice(0, maxFiles)
                .map((f) => `FILE: ${f}\n${(0, contentReader_1.readFile)(f)}`)
                .join("\n\n");
            const source = truncate(sourceRaw, maxChars);
            const doc = await (0, modules_1.generateModuleDocs)(moduleName, fileList, source);
            (0, markdownWriter_1.writeDoc)(path_1.default.join(options.output, "modules"), `${moduleName}.md`, doc);
            console.log(`📄 Module doc generated: ${moduleName}`);
        }
    }
    console.log("✅ Docs generation completed");
}

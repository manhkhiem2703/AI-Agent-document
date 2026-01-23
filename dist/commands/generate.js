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
async function generateDocs(options) {
    const root = process.cwd();
    const files = options.since
        ? (0, gitUtils_1.getChangedFiles)(options.since).map(f => path_1.default.join(root, f))
        : await (0, fileScanner_1.scanProject)(root);
    // ---------- Architecture ----------
    const tree = files
        .map(f => path_1.default.relative(root, f))
        .join("\n");
    const architectureSource = files
        .slice(0, 25)
        .map(f => `FILE: ${f}\n${(0, contentReader_1.readFile)(f)}`)
        .join("\n\n");
    const architecture = await (0, architecture_1.generateArchitectureDoc)(tree, architectureSource);
    (0, markdownWriter_1.writeDoc)(options.output, "architecture.md", architecture);
    // ---------- Modules ----------
    const modules = (0, moduleDetector_1.detectModules)(files, root);
    for (const [moduleName, moduleFiles] of Object.entries(modules)) {
        const fileList = moduleFiles
            .map(f => path_1.default.relative(root, f))
            .join("\n");
        const source = moduleFiles
            .slice(0, 20)
            .map(f => `FILE: ${f}\n${(0, contentReader_1.readFile)(f)}`)
            .join("\n\n");
        const doc = await (0, modules_1.generateModuleDocs)(moduleName, fileList, source);
        (0, markdownWriter_1.writeDoc)(path_1.default.join(options.output, "modules"), `${moduleName}.md`, doc);
        console.log(`📄 Module doc generated: ${moduleName}`);
    }
    console.log("✅ Docs generation completed");
}

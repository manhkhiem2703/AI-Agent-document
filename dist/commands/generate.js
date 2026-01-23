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
const fileRanker_1 = require("../scanner/fileRanker");
const docCache_1 = require("../cache/docCache");
const truncate = (s, maxChars) => s.length > maxChars ? s.slice(0, maxChars) + "\n\n...<truncated>" : s;
function buildPayload(files, maxFiles, maxChars) {
    const raw = files
        .slice(0, maxFiles)
        .map((f) => `FILE: ${f}\n${(0, contentReader_1.readFile)(f)}`)
        .join("\n\n");
    return truncate(raw, maxChars);
}
async function generateDocs(options) {
    const root = process.cwd();
    const allFiles = options.since
        ? (0, gitUtils_1.getChangedFiles)(options.since).map((f) => path_1.default.join(root, f))
        : await (0, fileScanner_1.scanProject)(root);
    const only = options.only ?? "all";
    const maxFiles = Math.max(1, options.maxFiles ?? 8);
    const maxChars = Math.max(5000, options.maxChars ?? 60000);
    const maxModules = Math.max(1, options.maxModules ?? 3);
    // Rank files globally for architecture (better signal, lower token)
    const rankedAll = (0, fileRanker_1.rankFiles)(allFiles, root);
    // ---------- Architecture ----------
    if (only === "architecture" || only === "all") {
        const tree = allFiles.map((f) => path_1.default.relative(root, f)).join("\n");
        const architecturePayload = buildPayload(rankedAll, maxFiles, maxChars);
        const archCacheKey = (0, docCache_1.getCacheKey)({
            kind: "architecture",
            name: "architecture",
            fileList: tree,
            payload: architecturePayload,
        });
        const cachedArch = (0, docCache_1.readCache)(archCacheKey);
        const architecture = cachedArch ?? (await (0, architecture_1.generateArchitectureDoc)(tree, architecturePayload));
        if (cachedArch) {
            console.log("🧠 Cache hit: architecture");
        }
        else {
            (0, docCache_1.writeCache)(archCacheKey, architecture);
            console.log("🧠 Cache miss: architecture (generated)");
        }
        (0, markdownWriter_1.writeDoc)(options.output, "architecture.md", architecture);
        console.log("📄 Architecture doc generated");
    }
    // ---------- Modules ----------
    if (only === "modules" || only === "all") {
        const modules = (0, moduleDetector_1.detectModules)(allFiles, root);
        const entries = Object.entries(modules).filter(([name]) => options.module ? name === options.module : true);
        const limitedEntries = entries.slice(0, maxModules);
        for (const [moduleName, moduleFiles] of limitedEntries) {
            const fileList = moduleFiles.map((f) => path_1.default.relative(root, f)).join("\n");
            const rankedModuleFiles = (0, fileRanker_1.rankFiles)(moduleFiles, root);
            const modulePayload = buildPayload(rankedModuleFiles, maxFiles, maxChars);
            const moduleCacheKey = (0, docCache_1.getCacheKey)({
                kind: "module",
                name: moduleName,
                fileList,
                payload: modulePayload,
            });
            const cachedModule = (0, docCache_1.readCache)(moduleCacheKey);
            const doc = cachedModule ?? (await (0, modules_1.generateModuleDocs)(moduleName, fileList, modulePayload));
            if (cachedModule) {
                console.log(`🧠 Cache hit: module ${moduleName}`);
            }
            else {
                (0, docCache_1.writeCache)(moduleCacheKey, doc);
                console.log(`🧠 Cache miss: module ${moduleName} (generated)`);
            }
            (0, markdownWriter_1.writeDoc)(path_1.default.join(options.output, "modules"), `${moduleName}.md`, doc);
            console.log(`📄 Module doc generated: ${moduleName}`);
        }
        if (entries.length > limitedEntries.length) {
            console.log(`ℹ️ Skipped ${entries.length - limitedEntries.length} modules due to --max-modules=${maxModules}. ` +
                `Re-run with higher limit or specify --module <name>.`);
        }
    }
    console.log("✅ Docs generation completed");
}

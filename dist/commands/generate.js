"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
    const vietnamese = options.vietnamese || options.language === "vi";
    const language = options.language || "en";
    // Helper function to generate Vietnamese version
    async function generateVietnameseVersion(englishContent, docType) {
        const { askLLM } = await Promise.resolve().then(() => __importStar(require("../llm/openaiClient")));
        const prompt = `Translate the following ${docType} documentation from English to Vietnamese. 
Keep the markdown formatting, code blocks, and technical terms. 
Make it natural Vietnamese while maintaining technical accuracy:

${englishContent}`;
        return await askLLM(prompt);
    }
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
        // Generate English version
        const filename = language === "vi" ? "architecture.vi.md" : "architecture.md";
        if (language === "vi") {
            // Generate Vietnamese directly
            const viArchitecture = await (0, architecture_1.generateArchitectureDoc)(tree, architecturePayload, "vi");
            (0, markdownWriter_1.writeDoc)(options.output, filename, viArchitecture);
        }
        else {
            (0, markdownWriter_1.writeDoc)(options.output, filename, architecture);
        }
        // Generate Vietnamese version if requested
        if (vietnamese && language === "en") {
            const viArchitecture = await generateVietnameseVersion(architecture, "architecture");
            (0, markdownWriter_1.writeDoc)(options.output, "architecture.vi.md", viArchitecture);
            console.log("📄 Architecture doc generated (Vietnamese)");
        }
        console.log(`📄 Architecture doc generated${language === "vi" ? " (Vietnamese)" : ""}`);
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
            // Generate English version
            const filename = language === "vi" ? `${moduleName}.vi.md` : `${moduleName}.md`;
            if (language === "vi") {
                // Generate Vietnamese directly
                const viDoc = await (0, modules_1.generateModuleDocs)(moduleName, fileList, modulePayload, "vi");
                (0, markdownWriter_1.writeDoc)(path_1.default.join(options.output, "modules"), filename, viDoc);
            }
            else {
                (0, markdownWriter_1.writeDoc)(path_1.default.join(options.output, "modules"), filename, doc);
            }
            // Generate Vietnamese version if requested
            if (vietnamese && language === "en") {
                const viDoc = await generateVietnameseVersion(doc, "module");
                (0, markdownWriter_1.writeDoc)(path_1.default.join(options.output, "modules"), `${moduleName}.vi.md`, viDoc);
                console.log(`📄 Module doc generated: ${moduleName} (Vietnamese)`);
            }
            console.log(`📄 Module doc generated: ${moduleName}${language === "vi" ? " (Vietnamese)" : ""}`);
        }
        if (entries.length > limitedEntries.length) {
            console.log(`ℹ️ Skipped ${entries.length - limitedEntries.length} modules due to --max-modules=${maxModules}. ` +
                `Re-run with higher limit or specify --module <name>.`);
        }
    }
    console.log("✅ Docs generation completed");
}

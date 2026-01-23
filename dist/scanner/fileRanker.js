"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rankFiles = rankFiles;
const path_1 = __importDefault(require("path"));
const IMPORTANT_PATTERNS = [
    /route/i,
    /router/i,
    /controller/i,
    /service/i,
    /api/i,
    /hook/i,
    /store/i,
    /slice/i,
    /middleware/i,
    /schema/i,
    /model/i,
    /dto/i,
    /validator/i,
    /utils/i,
];
function rankFiles(files, root) {
    return [...files].sort((a, b) => score(b, root) - score(a, root));
}
function score(filePath, root) {
    const rel = path_1.default.relative(root, filePath);
    let s = 0;
    // Prefer shorter paths (usually closer to feature root)
    s += Math.max(0, 30 - rel.split(path_1.default.sep).length * 3);
    // Prefer key filenames/patterns
    for (const re of IMPORTANT_PATTERNS) {
        if (re.test(rel))
            s += 25;
    }
    // Prefer index/entrypoints
    if (/index\.(ts|tsx|js|jsx)$/.test(rel))
        s += 20;
    if (/main\.(ts|js)$/.test(rel))
        s += 15;
    if (/app\.(ts|tsx|js|jsx)$/.test(rel))
        s += 15;
    // Prefer config
    if (/config/i.test(rel))
        s += 8;
    return s;
}

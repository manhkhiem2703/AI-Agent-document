"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCacheKey = getCacheKey;
exports.readCache = readCache;
exports.writeCache = writeCache;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const CACHE_DIR = ".ai-doc-cache";
function sha1(input) {
    return crypto_1.default.createHash("sha1").update(input).digest("hex");
}
function getCacheKey(parts) {
    return sha1(`${parts.kind}:${parts.name}:${parts.fileList}:${parts.payload}`);
}
function readCache(key) {
    const p = path_1.default.join(CACHE_DIR, `${key}.md`);
    if (!fs_1.default.existsSync(p))
        return null;
    return fs_1.default.readFileSync(p, "utf-8");
}
function writeCache(key, content) {
    fs_1.default.mkdirSync(CACHE_DIR, { recursive: true });
    fs_1.default.writeFileSync(path_1.default.join(CACHE_DIR, `${key}.md`), content);
}

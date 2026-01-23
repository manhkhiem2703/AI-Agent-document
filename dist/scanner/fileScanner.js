"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanProject = scanProject;
const fast_glob_1 = __importDefault(require("fast-glob"));
async function scanProject(root) {
    return (0, fast_glob_1.default)([
        "**/*.{ts,tsx,js,jsx}",
        "!**/node_modules/**",
        "!**/dist/**"
    ], {
        cwd: root,
        absolute: true
    });
}

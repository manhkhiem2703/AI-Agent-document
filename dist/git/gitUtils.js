"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChangedFiles = getChangedFiles;
const child_process_1 = require("child_process");
function getChangedFiles(since) {
    if (!since)
        return [];
    const output = (0, child_process_1.execSync)(`git diff --name-only ${since}`, { encoding: "utf-8" });
    return output
        .split("\n")
        .filter(Boolean)
        .filter(f => /\.(ts|tsx|js|jsx)$/.test(f));
}

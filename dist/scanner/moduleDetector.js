"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectModules = detectModules;
const path_1 = __importDefault(require("path"));
function detectModules(files, root) {
    const modules = {};
    for (const file of files) {
        const relative = path_1.default.relative(root, file);
        const parts = relative.split(path_1.default.sep);
        // src/<module>/...
        const moduleName = parts[0] === "src" && parts[1]
            ? parts[1]
            : "shared";
        if (!modules[moduleName]) {
            modules[moduleName] = [];
        }
        modules[moduleName].push(file);
    }
    return modules;
}

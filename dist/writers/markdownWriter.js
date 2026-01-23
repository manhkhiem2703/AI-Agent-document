"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.writeDoc = writeDoc;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function writeDoc(dir, fileName, content) {
    fs_1.default.mkdirSync(dir, { recursive: true });
    fs_1.default.writeFileSync(path_1.default.join(dir, fileName), content);
}

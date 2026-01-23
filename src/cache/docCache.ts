import fs from "fs";
import path from "path";
import crypto from "crypto";

const CACHE_DIR = ".ai-doc-cache";

function sha1(input: string) {
  return crypto.createHash("sha1").update(input).digest("hex");
}

export function getCacheKey(parts: {
  kind: "architecture" | "module";
  name: string;
  fileList: string;
  payload: string;
}) {
  return sha1(`${parts.kind}:${parts.name}:${parts.fileList}:${parts.payload}`);
}

export function readCache(key: string) {
  const p = path.join(CACHE_DIR, `${key}.md`);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, "utf-8");
}

export function writeCache(key: string, content: string) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(path.join(CACHE_DIR, `${key}.md`), content);
}

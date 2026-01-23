import fs from "fs";

export function readFile(file: string) {
  return fs.readFileSync(file, "utf-8");
}

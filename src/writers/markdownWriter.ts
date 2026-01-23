import fs from "fs";
import path from "path";

export function writeDoc(
  dir: string,
  fileName: string,
  content: string
) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, fileName),
    content
  );
}

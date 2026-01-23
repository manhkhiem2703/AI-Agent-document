import path from "path";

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

export function rankFiles(files: string[], root: string) {
  return [...files].sort((a, b) => score(b, root) - score(a, root));
}

function score(filePath: string, root: string) {
  const rel = path.relative(root, filePath);
  let s = 0;

  // Prefer shorter paths (usually closer to feature root)
  s += Math.max(0, 30 - rel.split(path.sep).length * 3);

  // Prefer key filenames/patterns
  for (const re of IMPORTANT_PATTERNS) {
    if (re.test(rel)) s += 25;
  }

  // Prefer index/entrypoints
  if (/index\.(ts|tsx|js|jsx)$/.test(rel)) s += 20;
  if (/main\.(ts|js)$/.test(rel)) s += 15;
  if (/app\.(ts|tsx|js|jsx)$/.test(rel)) s += 15;

  // Prefer config
  if (/config/i.test(rel)) s += 8;

  return s;
}

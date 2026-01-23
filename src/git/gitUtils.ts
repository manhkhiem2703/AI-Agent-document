import { execSync } from "child_process";

export function getChangedFiles(since?: string): string[] {
  if (!since) return [];

  const output = execSync(
    `git diff --name-only ${since}`,
    { encoding: "utf-8" }
  );

  return output
    .split("\n")
    .filter(Boolean)
    .filter(f => /\.(ts|tsx|js|jsx)$/.test(f));
}

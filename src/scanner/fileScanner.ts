import fg from "fast-glob";

export async function scanProject(root: string) {
  return fg([
    "**/*.{ts,tsx,js,jsx}",
    "!**/node_modules/**",
    "!**/dist/**"
  ], {
    cwd: root,
    absolute: true
  });
}

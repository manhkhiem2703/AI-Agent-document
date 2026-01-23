import path from "path";

export function detectModules(
  files: string[],
  root: string
): Record<string, string[]> {
  const modules: Record<string, string[]> = {};

  for (const file of files) {
    const relative = path.relative(root, file);
    const parts = relative.split(path.sep);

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
